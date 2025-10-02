"use client";

import {
  useUnifiedCourseAnalytics,
  useUnifiedCourseProgress,
  useUnifiedLessonProgress,
  useUnifiedVideoProgress
} from '@/hooks/use-unified-progress';
import {
  CourseProgressDetail,
  ProgressUpdateRequest,
  courseProgressAPI
} from '@/services/course-progress-api';
import {
  LessonProgressData,
  LessonProgressUpdateRequest,
  UnifiedCourseProgress,
  VideoProgressRequest
} from '@/services/unified-progress-api';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { toast } from 'sonner';

interface UnifiedProgressContextType {
  // Course-level progress (from unified-progress API)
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

  // Detailed progress (from course-progress API)
  detailedProgress: CourseProgressDetail | null;
  isDetailedProgressLoading: boolean;

  // Hierarchical progress (placeholder until wired to API)
  hierarchicalProgress: any | null;
  isHierarchicalProgressLoading: boolean;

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
  refreshDetailedProgress: () => Promise<void>;
  refreshHierarchicalProgress: () => Promise<void>;
  refreshAllProgress: () => Promise<void>;
  clearError: () => void;

  // Lesson management functions
  isLessonUnlocked: (lessonSlug: string) => boolean;
  getNextLessonToUnlock: () => string | null;
  getLastAccessedLesson: () => string | null;
  handleNextLesson: (currentLessonSlug: string, moduleSlug?: string) => Promise<string | null>;
  updateCourseProgress: (request: ProgressUpdateRequest) => Promise<void>;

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
  // Guard to prevent immediate downgrades or duplicate updates
  const recentUpdatesRef = React.useRef<Record<string, { lastCompletedAt?: number; lastPayload?: any }>>({});
  
  // Add detailed progress state - use ref to prevent losing data during re-renders
  const [detailedProgress, setDetailedProgress] = useState<CourseProgressDetail | null>(null);
  const [isDetailedProgressLoading, setIsDetailedProgressLoading] = useState(false);
  const detailedProgressRef = React.useRef<CourseProgressDetail | null>(null);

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

  // Detailed progress functions
  const fetchDetailedProgress = useCallback(async () => {
    if (!courseId) return;
    
    console.log('🔍 fetchDetailedProgress called for course:', courseId);
    setIsDetailedProgressLoading(true);
    try {
      const progress = await courseProgressAPI.getCourseProgress(courseId);
      console.log('✅ UnifiedProgressProvider - Detailed progress fetched:', {
        courseId: progress.courseId,
        totalLessons: progress.totalLessons,
        completedLessons: progress.completedLessons,
        unifiedLessonsCount: progress.unifiedLessons?.length,
        unifiedLessons: progress.unifiedLessons?.map((l: any) => ({
          slug: l.lessonSlug,
          status: l.completionStatus
        })),
        FULL_LESSONS_DATA: progress.unifiedLessons
      });
      
      // If unifiedLessons is empty or missing, try to populate from courseProgress
      if (!progress.unifiedLessons || progress.unifiedLessons.length === 0) {
        console.warn('⚠️ No unifiedLessons in detailed progress, attempting to use summary API data');
        if (courseProgress?.lessonProgress) {
          progress.unifiedLessons = Object.entries(courseProgress.lessonProgress).map(([lessonSlug, lessonData]: [string, any]) => ({
            lessonSlug,
            timeSpent: lessonData.timeSpent || 0,
            lastAccessed: lessonData.lastAccessed || '',
            completionStatus: lessonData.completionStatus || 'not_started',
            progressPercentage: lessonData.progressPercentage || 0
          }));
          
          // Sort lessons by slug to ensure proper order
          progress.unifiedLessons.sort((a: any, b: any) => {
            const extractNumbers = (slug: string) => {
              const match = slug.match(/lesson-(\d+)-(\d+)/);
              return match ? [parseInt(match[1]), parseInt(match[2])] : [0, 0];
            };
            const [moduleA, lessonA] = extractNumbers(a.lessonSlug);
            const [moduleB, lessonB] = extractNumbers(b.lessonSlug);
            if (moduleA !== moduleB) return moduleA - moduleB;
            return lessonA - lessonB;
          });
          
          console.log('✅ Populated unifiedLessons from summary API:', progress.unifiedLessons.length, 'lessons (sorted)');
        }
      }
      
      // Always update to ensure latest data is reflected
      // Create a new object reference to trigger re-renders
      const updatedProgress = { ...progress, _timestamp: Date.now() };
      detailedProgressRef.current = updatedProgress;
      setDetailedProgress(updatedProgress);
      console.log('✅ Detailed progress state updated successfully with timestamp:', updatedProgress._timestamp);
    } catch (err: any) {
      console.error('❌ Error fetching detailed progress:', err);
      setError(err.message || 'Failed to fetch detailed progress');
      
      // Fallback: Try to create detailed progress from summary API data
      console.log('🔄 Attempting fallback: creating detailed progress from summary API');
      if (courseProgress?.lessonProgress) {
        const unifiedLessons = Object.entries(courseProgress.lessonProgress).map(([lessonSlug, lessonData]: [string, any]) => ({
          lessonSlug,
          timeSpent: lessonData.timeSpent || 0,
          lastAccessed: lessonData.lastAccessed || '',
          completionStatus: lessonData.completionStatus || 'not_started',
          progressPercentage: lessonData.progressPercentage || 0
        }));
        
        // Sort lessons by slug to ensure proper order
        unifiedLessons.sort((a, b) => {
          const extractNumbers = (slug: string) => {
            const match = slug.match(/lesson-(\d+)-(\d+)/);
            return match ? [parseInt(match[1]), parseInt(match[2])] : [0, 0];
          };
          const [moduleA, lessonA] = extractNumbers(a.lessonSlug);
          const [moduleB, lessonB] = extractNumbers(b.lessonSlug);
          if (moduleA !== moduleB) return moduleA - moduleB;
          return lessonA - lessonB;
        });
        
        const fallbackProgress: CourseProgressDetail = {
          courseId: courseId,
          userId: '',
          courseTitle: '',
          overallCompletionStatus: courseProgress.overallCompletionStatus,
          overallProgressPercentage: courseProgress.overallProgressPercentage,
          totalModules: 0,
          totalLessons: courseProgress.totalLessons,
          completedModules: 0,
          completedLessons: courseProgress.completedLessons,
          inProgressLessons: courseProgress.inProgressLessons,
          notStartedLessons: courseProgress.notStartedLessons,
          totalTimeSpent: courseProgress.totalTimeSpent,
          firstAccessed: courseProgress.firstAccessed || '',
          lastAccessed: courseProgress.lastAccessed || '',
          modules: [],
          unifiedLessons
        };
        console.log('✅ Created fallback detailed progress:', fallbackProgress.unifiedLessons?.length, 'lessons (sorted)');
        const timestampedFallback = { ...fallbackProgress, _timestamp: Date.now() };
        detailedProgressRef.current = timestampedFallback;
        setDetailedProgress(timestampedFallback);
        setError(null); // Clear error since we have fallback data
      }
    } finally {
      setIsDetailedProgressLoading(false);
    }
  }, [courseId, courseProgress]);

  const refreshDetailedProgress = useCallback(async () => {
    await fetchDetailedProgress();
  }, [fetchDetailedProgress]);

  // Hierarchical progress functions
  const fetchHierarchicalProgress = useCallback(async () => {
    console.log('🎯 fetchHierarchicalProgress called with courseId:', courseId, 'type:', typeof courseId);
    
    if (!courseId) {
      console.warn('⚠️ Skipping hierarchical progress fetch - no courseId');
      return;
    }
    
    console.log('🔍 Fetching hierarchical progress for course:', courseId);
    console.log('📡 About to call API: /courses/' + courseId + '/progress');
    
    try {
      const progress = await courseProgressAPI.getHierarchicalProgress(courseId);
      console.log('✅ UnifiedProgressProvider - Hierarchical progress fetched:', {
        courseId: progress.courseId,
        totalModules: progress.totalModules,
        totalLessons: progress.totalLessons,
        completedModules: progress.completedModules,
        completedLessons: progress.completedLessons,
        modulesCount: progress.modules?.length,
        overallStatus: progress.overallCompletionStatus
      });
      
      // For now, we'll log but not set state since the API might not be ready yet
      console.log('📊 Hierarchical progress data available (not setting state yet)');
    } catch (err: any) {
      console.error('❌ Error fetching hierarchical progress:', err);
      console.error('❌ Error details:', {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data
      });
      // Don't set error - this is optional for now
    }
  }, [courseId]);

  const refreshHierarchicalProgress = useCallback(async () => {
    await fetchHierarchicalProgress();
  }, [fetchHierarchicalProgress]);

  const refreshAllProgress = useCallback(async () => {
    await Promise.all([fetchCourseProgress(), fetchDetailedProgress(), fetchHierarchicalProgress()]);
  }, [fetchCourseProgress, fetchDetailedProgress, fetchHierarchicalProgress]);

  // Lesson management functions
  const isLessonUnlocked = useCallback((lessonSlug: string): boolean => {
    if (!detailedProgress) return true; // Default to unlocked if no progress data
    return courseProgressAPI.isLessonUnlocked(detailedProgress, lessonSlug);
  }, [detailedProgress]);

  const getNextLessonToUnlock = useCallback((): string | null => {
    if (!detailedProgress) return null;
    return courseProgressAPI.getNextLessonToUnlock(detailedProgress);
  }, [detailedProgress]);

  const getLastAccessedLesson = useCallback((): string | null => {
    if (!courseProgress?.lessonProgress) return null;
    // Adapt summary (UnifiedCourseProgress) to CourseProgressSummary shape for helper
    const summaryLike: any = {
      lessonProgress: courseProgress.lessonProgress,
      overallProgress: String(courseProgress.overallProgressPercentage ?? 0),
      overallCompletionStatus: courseProgress.overallCompletionStatus,
      overallSuccessStatus: courseProgress.overallSuccessStatus,
      totalLessons: courseProgress.totalLessons,
      completedLessons: courseProgress.completedLessons,
      inProgressLessons: courseProgress.inProgressLessons,
      notStartedLessons: courseProgress.notStartedLessons,
      totalTimeSpent: courseProgress.totalTimeSpent,
      currentLesson: courseProgress.currentLessonSlug,
      currentModule: courseProgress.currentModuleSlug,
      contentProgress: courseProgress.contentProgress,
      activeSessions: 0,
      firstAccessed: courseProgress.firstAccessed,
      lastAccessed: courseProgress.lastAccessed,
    };
    return courseProgressAPI.getLastAccessedLesson(summaryLike);
  }, [courseProgress]);

  const updateCourseProgress = useCallback(async (request: ProgressUpdateRequest) => {
    try {
      await courseProgressAPI.updateLessonProgress(request);
      // Refresh both progress sources after update
      await refreshAllProgress();
    } catch (err: any) {
      console.error('Error updating course progress:', err);
      setError(err.message || 'Failed to update progress');
      throw err;
    }
  }, [refreshAllProgress]);

  const handleNextLesson = useCallback(async (currentLessonSlug: string, moduleSlug?: string): Promise<string | null> => {
    try {
      // Mark current lesson as completed
      await updateCourseProgress({
        courseId,
        lessonSlug: currentLessonSlug,
        moduleSlug,
        completionStatus: 'completed',
        progressPercentage: 100
      });

      // Get the next lesson to unlock
      const nextLesson = getNextLessonToUnlock();
      console.log('UnifiedProgressProvider - Next lesson to unlock:', nextLesson);
      return nextLesson;
    } catch (error) {
      console.error('Error handling next lesson:', error);
      throw error;
    }
  }, [courseId, updateCourseProgress, getNextLessonToUnlock]);

  // Aggregate loading state
  const isLoading = courseLoading || lessonLoading || isDetailedProgressLoading;

  // Fetch detailed progress and hierarchical progress on mount and when courseId changes
  useEffect(() => {
    console.log('🎬 UnifiedProgressProvider useEffect triggered with courseId:', courseId);
    if (courseId) {
      console.log('✅ courseId is valid, fetching progress data...');
      fetchDetailedProgress();
      fetchHierarchicalProgress();
    } else {
      console.warn('⚠️ No courseId provided to UnifiedProgressProvider');
    }
  }, [courseId, fetchDetailedProgress, fetchHierarchicalProgress]);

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
      console.log('📤 updateLessonProgress called with:', {
        currentLessonSlug,
        updates,
        timestamp: new Date().toISOString()
      });
      
      const targetLesson = (updates.lessonSlug || currentLessonSlug) as string | undefined;
      if (!targetLesson) {
        console.warn('No lesson slug available for progress update');
        return;
      }

      // Determine existing status/progress from available sources
      const summaryProgress = courseProgress?.lessonProgress?.[targetLesson];
      const detailed = (detailedProgress || detailedProgressRef.current)?.unifiedLessons?.find((l: any) => l.lessonSlug === targetLesson);
      const existingStatus: any = summaryProgress?.completionStatus || detailed?.completionStatus;
      const existingPct: number = summaryProgress?.progressPercentage ?? detailed?.progressPercentage ?? 0;

      // Prevent downgrades: do not change completed -> in_progress/not_started
      const requestedStatus = updates.completionStatus;
      const requestedPct = updates.progressPercentage ?? existingPct;

      // Avoid immediate downgrade right after completion (in case of stale mounts)
      const recent = recentUpdatesRef.current[targetLesson];
      const justCompleted = recent?.lastCompletedAt && Date.now() - recent.lastCompletedAt < 3000; // 3s window

      if ((existingStatus === 'completed' || justCompleted) && requestedStatus && requestedStatus !== 'completed') {
        console.warn('Skipping downgrade progress update for completed lesson:', targetLesson, updates);
        return;
      }

      // Skip no-op or regress percentage
      if (requestedStatus === 'in_progress' && (existingStatus === 'in_progress' || existingStatus === 'completed')) {
        if (requestedPct <= existingPct) {
          console.warn('Skipping non-improving in_progress update:', { targetLesson, requestedPct, existingPct });
          return;
        }
      }

      const payload = { lessonSlug: targetLesson, ...updates } as LessonProgressUpdateRequest;

      await updateProgress(payload);

      // Record completion timestamp
      if (payload.completionStatus === 'completed') {
        recentUpdatesRef.current[targetLesson] = {
          ...(recentUpdatesRef.current[targetLesson] || {}),
          lastCompletedAt: Date.now(),
          lastPayload: payload
        };
      } else {
        recentUpdatesRef.current[targetLesson] = {
          ...(recentUpdatesRef.current[targetLesson] || {}),
          lastPayload: payload
        };
      }
      
      console.log('✅ Progress update API call completed');
      
      // CRITICAL: Refresh detailed progress after updating so locking logic uses latest data
      console.log('🔄 Refreshing detailed progress after lesson update');
      await refreshDetailedProgress();
      console.log('✅ Detailed progress refreshed');
      
      await fetchCourseProgress(); // Also refresh summary
      console.log('✅ Course summary refreshed');
      
      toast.success('Progress updated successfully');
    } catch (err: any) {
      console.error('❌ Error updating lesson progress:', err);
      toast.error('Failed to update progress');
      throw err; // Re-throw to let the calling component handle it
    }
  }, [currentLessonSlug, updateProgress, courseId, refreshDetailedProgress, fetchCourseProgress]);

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
    // Course-level progress (from unified-progress API)
    courseProgress,
    courseProgressStats,

    // Detailed progress (from course-progress API) - use ref as fallback to prevent undefined
    detailedProgress: detailedProgress || detailedProgressRef.current,
    hierarchicalProgress: null, // Currently not implemented, added for sidebar compatibility
    isDetailedProgressLoading,
    isHierarchicalProgressLoading: false,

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
    refreshDetailedProgress,
    refreshHierarchicalProgress,
    refreshAllProgress,
    clearError,

    // Lesson management functions
    isLessonUnlocked,
    getNextLessonToUnlock,
    getLastAccessedLesson,
    handleNextLesson,
    updateCourseProgress,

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
    detailedProgress,
    isDetailedProgressLoading,
    currentLessonProgress,
    currentLessonSlug,
    isLoading,
    error,
    updateLessonProgress,
    trackVideoProgress,
    setCurrentLesson,
    refreshCourseProgress,
    refreshDetailedProgress,
    refreshAllProgress,
    clearError,
    isLessonUnlocked,
    getNextLessonToUnlock,
    getLastAccessedLesson,
    handleNextLesson,
    updateCourseProgress,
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

  const markAsCompleted = useCallback(async (score?: number, passed?: boolean, timeSpent?: number) => {
    await updateLessonProgress({
      completionStatus: 'completed',
      progressPercentage: 100,
      timeSpent: timeSpent || 1,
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

// Helper hook for assignment progress tracking
export function useAssignmentProgressTracking(courseId: string, lessonSlug: string, moduleSlug?: string) {
  const { updateLessonProgress } = useUnifiedProgress();

  const markAssignmentStarted = useCallback(async () => {
    await updateLessonProgress({
      completionStatus: 'in_progress',
      progressPercentage: 1,
      timeSpent: 1
    });
  }, [updateLessonProgress]);

  const markAssignmentCompleted = useCallback(async (score?: number, passed?: boolean, timeSpent?: number) => {
    await updateLessonProgress({
      completionStatus: 'completed',
      progressPercentage: 100,
      timeSpent: timeSpent || 1,
      score,
      passed
    });
  }, [updateLessonProgress]);

  return {
    markAssignmentStarted,
    markAssignmentCompleted
  };
}
