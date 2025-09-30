import {
    CourseProgressDetail,
    CourseProgressSummary,
    ProgressUpdateRequest,
    courseProgressAPI
} from '@/services/course-progress-api';
import { useCallback, useEffect, useState } from 'react';

// Hook for course progress summary (shows only started lessons)
export function useCourseProgressSummary(courseId: string) {
  const [summary, setSummary] = useState<CourseProgressSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchSummary = useCallback(async () => {
    if (!courseId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const summaryData = await courseProgressAPI.getCourseSummary(courseId);
      console.log('Course progress summary fetched:', summaryData);
      setSummary(summaryData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch course summary');
      console.error('Error fetching course summary:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (courseId) {
      fetchSummary();
    }
  }, [courseId, fetchSummary]);

  const getLastAccessedLesson = useCallback(() => {
    if (!summary) return null;
    return courseProgressAPI.getLastAccessedLesson(summary);
  }, [summary]);

  return {
    summary,
    isLoading,
    error,
    fetchSummary,
    getLastAccessedLesson,
    clearError: () => setError(null)
  };
}

// Hook for detailed course progress (shows all lessons including not_started)
export function useCourseProgressDetail(courseId: string) {
  const [progress, setProgress] = useState<CourseProgressDetail | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProgress = useCallback(async () => {
    if (!courseId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const progressData = await courseProgressAPI.getCourseProgress(courseId);
      console.log('Course progress detail fetched:', progressData);
      console.log('Course progress detail modules:', progressData?.modules);
      console.log('Course progress detail modules type:', typeof progressData?.modules);
      console.log('Course progress detail modules isArray:', Array.isArray(progressData?.modules));
      setProgress(progressData);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch course progress');
      console.error('Error fetching course progress:', err);
      console.error('Error details:', {
        message: err.message,
        status: err.status,
        response: err.response?.data
      });
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    if (courseId) {
      fetchProgress();
    }
  }, [courseId, fetchProgress]);

  const getNextLessonToUnlock = useCallback(() => {
    if (!progress) return null;
    return courseProgressAPI.getNextLessonToUnlock(progress);
  }, [progress]);

  const isLessonUnlocked = useCallback((lessonSlug: string) => {
    if (!progress) return false;
    return courseProgressAPI.isLessonUnlocked(progress, lessonSlug);
  }, [progress]);

  return {
    progress,
    isLoading,
    error,
    fetchProgress,
    getNextLessonToUnlock,
    isLessonUnlocked,
    clearError: () => setError(null)
  };
}

// Hook for updating lesson progress
export function useLessonProgressUpdate() {
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateProgress = useCallback(async (request: ProgressUpdateRequest) => {
    setIsUpdating(true);
    setError(null);
    
    try {
      await courseProgressAPI.updateLessonProgress(request);
      console.log('Lesson progress updated:', request);
    } catch (err: any) {
      setError(err.message || 'Failed to update lesson progress');
      console.error('Error updating lesson progress:', err);
      throw err;
    } finally {
      setIsUpdating(false);
    }
  }, []);

  return {
    updateProgress,
    isUpdating,
    error,
    clearError: () => setError(null)
  };
}

// Combined hook for complete course progress management
export function useCourseProgressManager(courseId: string) {
  const { summary, isLoading: summaryLoading, fetchSummary, getLastAccessedLesson } = useCourseProgressSummary(courseId);
  const { progress, isLoading: progressLoading, fetchProgress, getNextLessonToUnlock, isLessonUnlocked } = useCourseProgressDetail(courseId);
  const { updateProgress, isUpdating } = useLessonProgressUpdate();

  const isLoading = summaryLoading || progressLoading || isUpdating;

  // Update progress and refresh data
  const updateAndRefresh = useCallback(async (request: ProgressUpdateRequest) => {
    await updateProgress(request);
    // Refresh both summary and progress data after update
    await Promise.all([fetchSummary(), fetchProgress()]);
  }, [updateProgress, fetchSummary, fetchProgress]);

  // Navigate to last accessed lesson on page load
  const getInitialLesson = useCallback(() => {
    const lastLesson = getLastAccessedLesson();
    if (lastLesson) {
      console.log('Navigating to last accessed lesson:', lastLesson);
      return lastLesson;
    }
    
    // If no last accessed lesson, start with first lesson
    if (progress && progress.modules.length > 0 && progress.modules[0].lessons.length > 0) {
      const firstLesson = progress.modules[0].lessons[0].lessonSlug;
      console.log('No last accessed lesson, starting with first lesson:', firstLesson);
      return firstLesson;
    }
    
    return null;
  }, [getLastAccessedLesson, progress]);

  // Handle next button click with progress update and unlock logic
  const handleNextLesson = useCallback(async (currentLessonSlug: string, moduleSlug?: string) => {
    try {
      // First, mark current lesson as completed
      await updateProgress({
        courseId,
        lessonSlug: currentLessonSlug,
        moduleSlug,
        completionStatus: 'completed',
        progressPercentage: 100
      });

      // Refresh progress data to get updated state
      await fetchProgress();
      
      // Get the next lesson to unlock
      const nextLesson = getNextLessonToUnlock();
      
      console.log('Next lesson to unlock:', nextLesson);
      return nextLesson;
    } catch (error) {
      console.error('Error handling next lesson:', error);
      throw error;
    }
  }, [courseId, updateProgress, fetchProgress, getNextLessonToUnlock]);

  return {
    summary,
    progress,
    isLoading,
    getInitialLesson,
    handleNextLesson,
    isLessonUnlocked,
    updateAndRefresh,
    refreshData: () => Promise.all([fetchSummary(), fetchProgress()])
  };
}

