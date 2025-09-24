"use client";

import {
    useContentProgress,
    useCourseProgress,
    useLessonProgress,
    useOfflineProgress,
    useScormSession
} from '@/hooks/use-scorm-progress';
import {
    ContentProgress,
    CourseProgressSummary,
    LessonProgress,
    ProgressCalculations,
    ScormSession
} from '@/services/scorm-progress-api';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface ProgressContextType {
  // Course-level progress
  courseProgress: CourseProgressSummary | null;
  allLessonProgress: LessonProgress[];
  courseProgressStats: {
    total: number;
    completed: number;
    inProgress: number;
    notStarted: number;
    completionRate: number;
    totalTimeSpent: number;
    averageScore: number;
  };

  // Current lesson progress
  currentLessonProgress: LessonProgress | null;
  currentLessonSlug: string | null;

  // SCORM session management
  currentScormSession: ScormSession | null;
  isSessionActive: boolean;

  // Loading and error states
  isLoading: boolean;
  error: string | null;

  // Offline sync
  isOnline: boolean;
  isSyncing: boolean;
  offlineQueueCount: number;

  // Actions
  initializeSession: (courseId: string, scoId: string, lessonSlug?: string, moduleSlug?: string) => Promise<ScormSession | null>;
  updateSessionProgress: (updates: {
    completionStatus?: 'not attempted' | 'incomplete' | 'completed' | 'unknown';
    successStatus?: 'passed' | 'failed' | 'unknown';
    progressMeasure?: number;
    scoreScaled?: number;
    scoreRaw?: number;
    sessionTime?: number;
    lessonLocation?: string;
    suspendData?: string;
  }, immediate?: boolean) => Promise<void>;
  terminateCurrentSession: (suspendData?: string) => Promise<void>;

  updateLessonProgress: (lessonSlug: string, updates: {
    completionStatus?: 'not_started' | 'in_progress' | 'completed' | 'failed';
    progressPercentage?: number;
    timeSpent?: number;
    score?: number;
    passed?: boolean;
  }) => Promise<void>;

  updateContentProgress: (lessonSlug: string, contentId: string, updates: Partial<ContentProgress>) => Promise<void>;

  // Content tracking helpers
  trackVideoProgress: (contentId: string, currentTime: number, duration: number) => void;
  trackReadingProgress: (contentId: string, scrollProgress: number, timeSpent: number) => void;
  trackQuizCompletion: (contentId: string, score: number, passed: boolean, attempts: number) => void;
  trackAssignmentSubmission: (contentId: string, submitted: boolean, score?: number) => void;

  // Progress calculations
  calculateCourseProgress: (method?: 'equal' | 'time' | 'content', weights?: Record<string, number>) => number;

  // Data refresh
  refreshCourseProgress: () => Promise<void>;
  refreshLessonProgress: (lessonSlug?: string) => Promise<void>;

  // Utilities
  clearError: () => void;
  setCurrentLesson: (lessonSlug: string) => void;
}

const ProgressContext = createContext<ProgressContextType | null>(null);

interface ProgressProviderProps {
  children: React.ReactNode;
  courseId: string;
}

export function ProgressProvider({ children, courseId }: ProgressProviderProps) {
  const [currentLessonSlug, setCurrentLessonSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize hooks
  const {
    currentSession,
    isLoading: sessionLoading,
    error: sessionError,
    initializeSession: initScormSession,
    updateSession,
    terminateSession
  } = useScormSession(courseId);

  const {
    courseProgress,
    allLessonProgress,
    isLoading: courseLoading,
    error: courseError,
    fetchCourseProgress,
    calculateProgress,
    getProgressStats
  } = useCourseProgress(courseId);

  const {
    lessonProgress: currentLessonProgress,
    isLoading: lessonLoading,
    error: lessonError,
    fetchLessonProgress,
    updateLessonProgress: updateLesson,
    updateContentProgress: updateContent
  } = useLessonProgress(courseId, currentLessonSlug || undefined, allLessonProgress);

  const {
    trackVideoProgress: trackVideo,
    trackReadingProgress: trackReading,
    trackQuizCompletion: trackQuiz,
    trackAssignmentSubmission: trackAssignment
  } = useContentProgress();

  const {
    isOnline,
    isSyncing,
    offlineQueue,
    storeOfflineUpdate,
    syncOfflineUpdates
  } = useOfflineProgress();

  // Aggregate loading state
  const isLoading = sessionLoading || lessonLoading || courseLoading;

  // Aggregate error state
  useEffect(() => {
    const errors = [sessionError, lessonError, courseError].filter(Boolean);
    if (errors.length > 0) {
      setError(errors[0]);
    } else {
      setError(null);
    }
  }, [sessionError, lessonError, courseError]);

  // Initialize session wrapper
  const initializeSession = useCallback(async (
    courseId: string,
    scoId: string,
    lessonSlug?: string,
    moduleSlug?: string
  ) => {
    try {
      const session = await initScormSession({
        courseId,
        scoId,
        lessonSlug,
        moduleSlug,
        lessonMode: 'normal',
        credit: 'credit',
        completionStatus: 'not attempted',
        progressMeasure: 0.0
      });

      if (lessonSlug) {
        setCurrentLessonSlug(lessonSlug);
      }

      return session;
    } catch (err: any) {
      console.error('Session initialization failed:', err);
      
      // Handle duplicate lesson progress error gracefully
      if (err.message && err.message.includes('UQ_lesson_progress_user_course_lesson')) {
        console.log('Lesson progress already exists, continuing without error');
        toast.info('Resuming existing lesson progress');
        
        if (lessonSlug) {
          setCurrentLessonSlug(lessonSlug);
        }
        
        // Don't set this as an error since it's expected behavior
        return null;
      }
      
      setError(err.message || 'Failed to initialize session');
      
      if (!isOnline) {
        storeOfflineUpdate({
          type: 'session',
          action: 'initialize',
          data: { courseId, scoId, lessonSlug, moduleSlug }
        });
        toast.info('Session will be initialized when you reconnect');
      } else {
        toast.error('Failed to initialize progress tracking');
      }
      
      return null;
    }
  }, [initScormSession, isOnline, storeOfflineUpdate]);

  // Update session progress wrapper
  const updateSessionProgress = useCallback(async (updates: {
    completionStatus?: 'not attempted' | 'incomplete' | 'completed' | 'unknown';
    successStatus?: 'passed' | 'failed' | 'unknown';
    progressMeasure?: number;
    scoreScaled?: number;
    scoreRaw?: number;
    sessionTime?: number;
    lessonLocation?: string;
    suspendData?: string;
  }, immediate = false) => {
    try {
      // Validate progress measure
      if (updates.progressMeasure !== undefined) {
        updates.progressMeasure = ProgressCalculations.validateProgressMeasure(updates.progressMeasure);
      }

      // Validate scores
      if (updates.scoreRaw !== undefined && updates.scoreScaled !== undefined) {
        updates.scoreRaw = ProgressCalculations.validateScore(updates.scoreRaw, 0, 100);
        updates.scoreScaled = ProgressCalculations.validateScore(updates.scoreScaled, -1, 1);
      }

      if (isOnline) {
        await updateSession(updates, immediate);
      } else {
        storeOfflineUpdate({
          type: 'session',
          action: 'update',
          data: updates
        });
        toast.info('Progress saved offline and will sync when you reconnect');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update session progress');
      
      // Store offline for retry
      if (!isOnline) {
        storeOfflineUpdate({
          type: 'session',
          action: 'update',
          data: updates
        });
      }
    }
  }, [updateSession, isOnline, storeOfflineUpdate]);

  // Terminate session wrapper
  const terminateCurrentSession = useCallback(async (suspendData?: string) => {
    try {
      if (isOnline) {
        await terminateSession(suspendData, 'normal');
      } else {
        storeOfflineUpdate({
          type: 'session',
          action: 'terminate',
          data: { suspendData }
        });
      }
      setCurrentLessonSlug(null);
    } catch (err: any) {
      setError(err.message || 'Failed to terminate session');
    }
  }, [terminateSession, isOnline, storeOfflineUpdate]);

  // Update lesson progress wrapper
  const updateLessonProgress = useCallback(async (lessonSlug: string, updates: {
    moduleSlug?: string;
    lessonTitle?: string;
    completionStatus?: 'not_started' | 'in_progress' | 'completed' | 'failed';
    progressPercentage?: number;
    timeSpent?: number;
    score?: number;
    passed?: boolean;
    bookmark?: string;
  }) => {
    try {
      if (isOnline) {
        await updateLesson({
          ...updates,
          metadata: {
            device: navigator.userAgent.includes('Mobile') ? 'mobile' : 'desktop',
            browser: navigator.userAgent,
            completionTrigger: updates.completionStatus === 'completed' ? 'content_completed' : 'progress_update'
          }
        });
        // Refresh course progress after lesson update
        await fetchCourseProgress();
      } else {
        storeOfflineUpdate({
          type: 'lesson',
          action: 'update',
          data: { lessonSlug, ...updates }
        });
        toast.info('Lesson progress saved offline');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update lesson progress');
      throw err;
    }
  }, [updateLesson, fetchCourseProgress, isOnline, storeOfflineUpdate]);

  // Update content progress wrapper
  const updateContentProgress = useCallback(async (lessonSlug: string, contentId: string, updates: Partial<ContentProgress>, moduleSlug?: string, lessonTitle?: string) => {
    try {
      if (isOnline) {
        await updateContent(contentId, updates, moduleSlug, lessonTitle);
        // Refresh course progress after content update
        await fetchCourseProgress();
      } else {
        storeOfflineUpdate({
          type: 'content',
          action: 'update',
          data: { lessonSlug, contentId, moduleSlug, lessonTitle, ...updates }
        });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to update content progress');
    }
  }, [updateContent, fetchCourseProgress, isOnline, storeOfflineUpdate]);

  // Content tracking with automatic progress updates
  const trackVideoProgress = useCallback((contentId: string, currentTime: number, duration: number) => {
    trackVideo(contentId, currentTime, duration, async (progressMeasure, completed) => {
      // Update SCORM session
      await updateSessionProgress({
        progressMeasure,
        completionStatus: completed ? 'completed' : 'incomplete',
        sessionTime: Math.floor(currentTime),
        lessonLocation: `video_${Math.floor(currentTime)}`
      });

      // Update content progress if lesson is set
      if (currentLessonSlug) {
        await updateContentProgress(currentLessonSlug, contentId, {
          type: 'video',
          completed,
          progressPercentage: Math.round(progressMeasure * 100),
          timeSpent: Math.floor(currentTime),
          lastAccessed: new Date().toISOString()
        });
      }
    });
  }, [trackVideo, updateSessionProgress, updateContentProgress, currentLessonSlug]);

  const trackReadingProgress = useCallback((contentId: string, scrollProgress: number, timeSpent: number, moduleSlug?: string, lessonTitle?: string) => {
    trackReading(contentId, scrollProgress, timeSpent, async (progressMeasure, completed) => {
      // Update SCORM session
      await updateSessionProgress({
        progressMeasure,
        completionStatus: completed ? 'completed' : 'incomplete',
        sessionTime: timeSpent,
        lessonLocation: `scroll_${Math.floor(scrollProgress)}`
      });

      // Update content progress if lesson is set
      if (currentLessonSlug) {
        await updateContentProgress(currentLessonSlug, contentId, {
          type: 'reading',
          completed,
          progressPercentage: Math.round(progressMeasure * 100),
          timeSpent,
          lastAccessed: new Date().toISOString()
        }, moduleSlug, lessonTitle);
        
        // Note: Lesson-level progress updates are handled by the content progress update
        // which automatically recalculates lesson progress based on all content items
      }
    });
  }, [trackReading, updateSessionProgress, updateContentProgress, currentLessonSlug]);

  const trackQuizCompletion = useCallback((contentId: string, score: number, passed: boolean, attempts: number) => {
    trackQuiz(contentId, score, passed, attempts, async (progressMeasure, completed, finalScore, finalPassed) => {
      // Update SCORM session
      await updateSessionProgress({
        progressMeasure,
        completionStatus: 'completed',
        successStatus: finalPassed ? 'passed' : 'failed',
        scoreRaw: finalScore,
        scoreScaled: finalScore / 100
      }, true); // Force immediate commit for quiz results

      // Update content progress if lesson is set
      if (currentLessonSlug) {
        await updateContentProgress(currentLessonSlug, contentId, {
          type: 'quiz',
          completed: true,
          progressPercentage: 100,
          score: finalScore,
          attempts,
          lastAccessed: new Date().toISOString()
        });

        // Update overall lesson progress
        await updateLessonProgress(currentLessonSlug, {
          score: finalScore,
          passed: finalPassed
        });
      }
    });
  }, [trackQuiz, updateSessionProgress, updateContentProgress, updateLessonProgress, currentLessonSlug]);

  const trackAssignmentSubmission = useCallback((contentId: string, submitted: boolean, score?: number) => {
    trackAssignment(contentId, submitted, score, async (progressMeasure, completed, finalScore) => {
      // Update SCORM session
      await updateSessionProgress({
        progressMeasure,
        completionStatus: completed ? 'completed' : 'incomplete',
        scoreRaw: finalScore,
        scoreScaled: finalScore ? finalScore / 100 : undefined
      }, true); // Force immediate commit for assignment submissions

      // Update content progress if lesson is set
      if (currentLessonSlug) {
        await updateContentProgress(currentLessonSlug, contentId, {
          type: 'assignment',
          completed,
          progressPercentage: completed ? 100 : 0,
          score: finalScore,
          lastAccessed: new Date().toISOString()
        });

        // Update overall lesson progress
        await updateLessonProgress(currentLessonSlug, {
          score: finalScore,
          completionStatus: completed ? 'completed' : 'in_progress'
        });
      }
    });
  }, [trackAssignment, updateSessionProgress, updateContentProgress, updateLessonProgress, currentLessonSlug]);

  // Calculate course progress
  const calculateCourseProgress = useCallback((method: 'equal' | 'time' | 'content' = 'equal', weights?: Record<string, number>) => {
    return calculateProgress(method, weights);
  }, [calculateProgress]);

  // Set current lesson
  const setCurrentLesson = useCallback((lessonSlug: string) => {
    setCurrentLessonSlug(lessonSlug);
  }, []);

  // Refresh functions
  const refreshCourseProgress = useCallback(async () => {
    await fetchCourseProgress();
  }, [fetchCourseProgress]);

  const refreshLessonProgress = useCallback(async (lessonSlug?: string) => {
    // Instead of fetching individual lesson progress, refresh all lesson progress
    // This is more efficient and ensures we have the latest data for all lessons
    await fetchCourseProgress();
  }, [fetchCourseProgress]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Auto-sync when coming back online
  useEffect(() => {
    if (isOnline && offlineQueue.length > 0) {
      syncOfflineUpdates();
    }
  }, [isOnline, offlineQueue.length, syncOfflineUpdates]);

  // Get progress stats
  const courseProgressStats = getProgressStats();

  const value: ProgressContextType = {
    // Data
    courseProgress,
    allLessonProgress,
    courseProgressStats,
    currentLessonProgress,
    currentLessonSlug,
    currentScormSession: currentSession,
    isSessionActive: currentSession?.sessionStatus === 'active',

    // States
    isLoading,
    error,
    isOnline,
    isSyncing,
    offlineQueueCount: offlineQueue.length,

    // Actions
    initializeSession,
    updateSessionProgress,
    terminateCurrentSession,
    updateLessonProgress,
    updateContentProgress,

    // Content tracking
    trackVideoProgress,
    trackReadingProgress,
    trackQuizCompletion,
    trackAssignmentSubmission,

    // Progress calculations
    calculateCourseProgress,

    // Refresh
    refreshCourseProgress,
    refreshLessonProgress,

    // Utilities
    clearError,
    setCurrentLesson
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return context;
}
