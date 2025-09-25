"use client";

import {
    useUnifiedCourseAnalytics,
    useUnifiedCourseProgress,
    useUnifiedLessonProgress,
    useUnifiedVideoProgress
} from '@/hooks/use-unified-progress';
import {
    LessonProgressData,
    LessonProgressUpdateRequest,
    UnifiedCourseProgress,
    VideoProgressRequest
} from '@/services/unified-progress-api';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface UnifiedProgressContextType {
  // Course-level progress
  courseProgress: UnifiedCourseProgress | null;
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
  currentLessonProgress: LessonProgressData | null;
  currentLessonSlug: string | null;

  // Loading and error states
  isLoading: boolean;
  error: string | null;

  // Actions
  updateLessonProgress: (updates: Partial<LessonProgressUpdateRequest>) => Promise<void>;
  trackVideoProgress: (request: VideoProgressRequest) => Promise<void>;
  setCurrentLesson: (lessonSlug: string) => void;
  refreshCourseProgress: () => Promise<void>;
  clearError: () => void;

  // Video tracking
  getVideoBookmark: (playbackId: string) => Promise<any>;
  setVideoBookmark: (playbackId: string, currentTime: number, duration: number) => Promise<void>;
  getVideoAnalytics: (playbackId: string) => Promise<any>;

  // Analytics
  getLearningPathRecommendations: () => Promise<any>;
  getProgressHistory: (limit?: number) => Promise<any[]>;
  exportProgressData: () => Promise<any>;
}

const UnifiedProgressContext = createContext<UnifiedProgressContextType | undefined>(undefined);

interface UnifiedProgressProviderProps {
  children: React.ReactNode;
  courseId: string;
}

export function UnifiedProgressProvider({ children, courseId }: UnifiedProgressProviderProps) {
  const [currentLessonSlug, setCurrentLessonSlug] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Initialize hooks
  const {
    courseProgress,
    isLoading: courseLoading,
    error: courseError,
    fetchCourseProgress,
    updateLessonProgress: updateLesson,
    trackVideoProgress: trackVideo
  } = useUnifiedCourseProgress(courseId);

  const {
    lessonProgress: currentLessonProgress,
    isLoading: lessonLoading,
    error: lessonError,
    updateProgress
  } = useUnifiedLessonProgress(courseId, currentLessonSlug || undefined);

  const {
    trackProgress,
    getVideoBookmark: getBookmark,
    setVideoBookmark: setBookmark,
    getVideoAnalytics: getAnalytics,
    error: videoError
  } = useUnifiedVideoProgress(courseId);

  const {
    getLearningPathRecommendations,
    getProgressHistory,
    exportProgressData,
    error: analyticsError
  } = useUnifiedCourseAnalytics(courseId);

  // Aggregate loading state
  const isLoading = courseLoading || lessonLoading;

  // Aggregate error state
  useEffect(() => {
    const errors = [courseError, lessonError, videoError, analyticsError].filter(Boolean);
    if (errors.length > 0) {
      setError(errors[0]);
    } else {
      setError(null);
    }
  }, [courseError, lessonError, videoError, analyticsError]);

  // Calculate course progress stats
  const courseProgressStats = React.useMemo(() => {
    if (!courseProgress) {
      return {
        total: 0,
        completed: 0,
        inProgress: 0,
        notStarted: 0,
        completionRate: 0,
        totalTimeSpent: 0,
        averageScore: 0
      };
    }

    return {
      total: courseProgress.totalLessons,
      completed: courseProgress.completedLessons,
      inProgress: courseProgress.inProgressLessons,
      notStarted: courseProgress.notStartedLessons,
      completionRate: courseProgress.overallProgressPercentage,
      totalTimeSpent: courseProgress.totalTimeSpent,
      averageScore: 0 // Calculate from lesson scores if needed
    };
  }, [courseProgress]);

  // Update lesson progress wrapper
  const updateLessonProgress = useCallback(async (updates: Partial<LessonProgressUpdateRequest>) => {
    try {
      if (currentLessonSlug) {
        await updateProgress({
          lessonSlug: currentLessonSlug,
          ...updates
        });
      } else {
        // If no current lesson slug, we need to provide one in the updates
        if (!updates.lessonSlug) {
          console.warn('No lesson slug available for progress update');
          return;
        }
        await updateProgress(updates);
      }
      
      toast.success('Progress updated successfully');
    } catch (err: any) {
      console.error('Error updating lesson progress:', err);
      toast.error('Failed to update progress');
      throw err; // Re-throw to let the calling component handle it
    }
  }, [currentLessonSlug, updateProgress, courseId]);

  // Track video progress wrapper
  const trackVideoProgress = useCallback(async (request: VideoProgressRequest) => {
    try {
      await trackProgress(request);
    } catch (err: any) {
      console.error('Error tracking video progress:', err);
      toast.error('Failed to track video progress');
    }
  }, [trackProgress]);

  // Set current lesson
  const setCurrentLesson = useCallback((lessonSlug: string) => {
    setCurrentLessonSlug(lessonSlug);
  }, []);

  // Refresh course progress
  const refreshCourseProgress = useCallback(async () => {
    try {
      await fetchCourseProgress();
    } catch (err: any) {
      console.error('Error refreshing course progress:', err);
      toast.error('Failed to refresh progress');
    }
  }, [fetchCourseProgress]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Context value
  const contextValue: UnifiedProgressContextType = React.useMemo(() => ({
    // Course-level progress
    courseProgress,
    courseProgressStats,

    // Current lesson progress
    currentLessonProgress,
    currentLessonSlug,

    // Loading and error states
    isLoading,
    error,

    // Actions
    updateLessonProgress,
    trackVideoProgress,
    setCurrentLesson,
    refreshCourseProgress,
    clearError,

    // Video tracking
    getVideoBookmark: getBookmark,
    setVideoBookmark: setBookmark,
    getVideoAnalytics: getAnalytics,

    // Analytics
    getLearningPathRecommendations,
    getProgressHistory,
    exportProgressData
  }), [
    courseProgress,
    courseProgressStats,
    currentLessonProgress,
    currentLessonSlug,
    isLoading,
    error,
    updateLessonProgress,
    trackVideoProgress,
    setCurrentLesson,
    refreshCourseProgress,
    clearError,
    getBookmark,
    setBookmark,
    getAnalytics,
    getLearningPathRecommendations,
    getProgressHistory,
    exportProgressData
  ]);

  return (
    <UnifiedProgressContext.Provider value={contextValue}>
      {children}
    </UnifiedProgressContext.Provider>
  );
}

// Hook to use unified progress context
export function useUnifiedProgress(): UnifiedProgressContextType {
  const context = useContext(UnifiedProgressContext);
  if (context === undefined) {
    throw new Error('useUnifiedProgress must be used within a UnifiedProgressProvider');
  }
  return context;
}

// Helper hook for video progress tracking
export function useVideoProgressTracking(courseId: string, lessonSlug: string, moduleSlug?: string) {
  const { trackVideoProgress, getVideoBookmark, setVideoBookmark } = useUnifiedProgress();

  const trackProgress = useCallback(async (
    playbackId: string,
    currentTime: number,
    duration: number,
    eventType: 'start' | 'progress' | 'pause' | 'complete' = 'progress'
  ) => {
    const progressPercentage = (currentTime / duration) * 100;
    
    await trackVideoProgress({
      courseId,
      lessonSlug,
      moduleSlug,
      playbackId,
      currentTime,
      duration,
      progressPercentage,
      eventType
    });
  }, [trackVideoProgress, courseId, lessonSlug, moduleSlug]);

  const getBookmark = useCallback(async (playbackId: string) => {
    return await getVideoBookmark(playbackId);
  }, [getVideoBookmark]);

  const setBookmark = useCallback(async (playbackId: string, currentTime: number, duration: number) => {
    await setVideoBookmark(playbackId, currentTime, duration);
  }, [setVideoBookmark]);

  return {
    trackProgress,
    getBookmark,
    setBookmark
  };
}

// Helper hook for lesson progress tracking
export function useLessonProgressTracking(courseId: string, lessonSlug: string, moduleSlug?: string) {
  const { updateLessonProgress } = useUnifiedProgress();

  const markAsStarted = useCallback(async () => {
    await updateLessonProgress({
      completionStatus: 'in_progress',
      progressPercentage: 1,
      timeSpent: 1
    });
  }, [updateLessonProgress]);

  const updateProgress = useCallback(async (progressPercentage: number, timeSpent: number) => {
    await updateLessonProgress({
      progressPercentage,
      timeSpent,
      completionStatus: progressPercentage >= 100 ? 'completed' : 'in_progress'
    });
  }, [updateLessonProgress]);

  const markAsCompleted = useCallback(async (score?: number, passed?: boolean) => {
    await updateLessonProgress({
      completionStatus: 'completed',
      progressPercentage: 100,
      score,
      passed
    });
  }, [updateLessonProgress]);

  return {
    markAsStarted,
    updateProgress,
    markAsCompleted
  };
}
