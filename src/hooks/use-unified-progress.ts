import {
    LessonProgressData,
    LessonProgressUpdateRequest,
    UnifiedCourseProgress,
    unifiedProgressAPI,
    VideoAnalytics,
    VideoBookmark,
    VideoProgressRequest
} from '@/services/unified-progress-api';
import { useCallback, useEffect, useState } from 'react';

// Hook for course progress management
export function useUnifiedCourseProgress(courseId: string) {
  const [courseProgress, setCourseProgress] = useState<UnifiedCourseProgress | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchCourseProgress = useCallback(async () => {
    if (!courseId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const progress = await unifiedProgressAPI.getCourseProgressSummary(courseId);
      console.log('useUnifiedCourseProgress - Fetched progress data:', progress);
      setCourseProgress(progress);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch course progress');
      console.error('Error fetching course progress:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  const updateLessonProgress = useCallback(async (request: LessonProgressUpdateRequest) => {
    try {
      await unifiedProgressAPI.updateLessonProgress(request);
      // Refresh course progress after update
      await fetchCourseProgress();
    } catch (err: any) {
      setError(err.message || 'Failed to update lesson progress');
      console.error('Error updating lesson progress:', err);
    }
  }, [fetchCourseProgress]);

  const trackVideoProgress = useCallback(async (request: VideoProgressRequest) => {
    try {
      await unifiedProgressAPI.trackVideoProgress(request);
      // Refresh course progress after tracking
      await fetchCourseProgress();
    } catch (err: any) {
      setError(err.message || 'Failed to track video progress');
      console.error('Error tracking video progress:', err);
    }
  }, [fetchCourseProgress]);

  useEffect(() => {
    if (courseId) {
      console.log('useUnifiedCourseProgress - Fetching course progress for:', courseId);
      fetchCourseProgress();
    }
  }, [courseId, fetchCourseProgress]);

  return {
    courseProgress,
    isLoading,
    error,
    fetchCourseProgress,
    updateLessonProgress,
    trackVideoProgress,
    clearError: () => setError(null)
  };
}

// Hook for lesson progress management
export function useUnifiedLessonProgress(courseId: string, lessonSlug?: string) {
  const [lessonProgress, setLessonProgress] = useState<LessonProgressData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchLessonProgress = useCallback(async () => {
    if (!courseId || !lessonSlug) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const progress = await unifiedProgressAPI.getLessonProgress(courseId, lessonSlug);
      setLessonProgress(progress);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch lesson progress');
      console.error('Error fetching lesson progress:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId, lessonSlug]);

  const updateProgress = useCallback(async (updates: Partial<LessonProgressUpdateRequest>) => {
    if (!courseId || !lessonSlug) return;
    
    try {
      const request: LessonProgressUpdateRequest = {
        courseId,
        lessonSlug,
        ...updates
      };
      
      const updatedProgress = await unifiedProgressAPI.updateLessonProgress(request);
      setLessonProgress(updatedProgress);
    } catch (err: any) {
      setError(err.message || 'Failed to update lesson progress');
      console.error('Error updating lesson progress:', err);
    }
  }, [courseId, lessonSlug]);

  useEffect(() => {
    fetchLessonProgress();
  }, [fetchLessonProgress]);

  return {
    lessonProgress,
    isLoading,
    error,
    fetchLessonProgress,
    updateProgress,
    clearError: () => setError(null)
  };
}

// Hook for video progress tracking
export function useUnifiedVideoProgress(courseId: string) {
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const trackProgress = useCallback(async (request: VideoProgressRequest) => {
    setIsTracking(true);
    setError(null);
    
    try {
      await unifiedProgressAPI.trackVideoProgress(request);
    } catch (err: any) {
      setError(err.message || 'Failed to track video progress');
      console.error('Error tracking video progress:', err);
    } finally {
      setIsTracking(false);
    }
  }, []);

  const getVideoAnalytics = useCallback(async (playbackId: string, courseId?: string, lessonSlug?: string): Promise<VideoAnalytics | null> => {
    try {
      return await unifiedProgressAPI.getVideoAnalytics(playbackId, courseId, lessonSlug);
    } catch (err: any) {
      setError(err.message || 'Failed to get video analytics');
      console.error('Error getting video analytics:', err);
      return null;
    }
  }, []);

  const getVideoBookmark = useCallback(async (playbackId: string): Promise<VideoBookmark | null> => {
    try {
      return await unifiedProgressAPI.getVideoBookmark(playbackId);
    } catch (err: any) {
      setError(err.message || 'Failed to get video bookmark');
      console.error('Error getting video bookmark:', err);
      return null;
    }
  }, []);

  const setVideoBookmark = useCallback(async (playbackId: string, currentTime: number, duration: number) => {
    try {
      await unifiedProgressAPI.setVideoBookmark(playbackId, currentTime, duration);
    } catch (err: any) {
      setError(err.message || 'Failed to set video bookmark');
      console.error('Error setting video bookmark:', err);
    }
  }, []);

  return {
    trackProgress,
    getVideoAnalytics,
    getVideoBookmark,
    setVideoBookmark,
    isTracking,
    error,
    clearError: () => setError(null)
  };
}

// Hook for course analytics
export function useUnifiedCourseAnalytics(courseId: string) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(async () => {
    if (!courseId) return;
    
    setIsLoading(true);
    setError(null);
    
    try {
      const data = await unifiedProgressAPI.getCourseAnalytics(courseId);
      setAnalytics(data);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch course analytics');
      console.error('Error fetching course analytics:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  const getLearningPathRecommendations = useCallback(async () => {
    if (!courseId) return null;
    
    try {
      return await unifiedProgressAPI.getLearningPathRecommendations(courseId);
    } catch (err: any) {
      setError(err.message || 'Failed to get learning path recommendations');
      console.error('Error getting learning path recommendations:', err);
      return null;
    }
  }, [courseId]);

  const getProgressHistory = useCallback(async (limit = 50) => {
    if (!courseId) return [];
    
    try {
      return await unifiedProgressAPI.getProgressHistory(courseId, limit);
    } catch (err: any) {
      setError(err.message || 'Failed to get progress history');
      console.error('Error getting progress history:', err);
      return [];
    }
  }, [courseId]);

  const exportProgressData = useCallback(async () => {
    if (!courseId) return null;
    
    try {
      return await unifiedProgressAPI.exportProgressData(courseId);
    } catch (err: any) {
      setError(err.message || 'Failed to export progress data');
      console.error('Error exporting progress data:', err);
      return null;
    }
  }, [courseId]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  return {
    analytics,
    isLoading,
    error,
    fetchAnalytics,
    getLearningPathRecommendations,
    getProgressHistory,
    exportProgressData,
    clearError: () => setError(null)
  };
}

// Hook for bulk operations
export function useUnifiedBulkOperations() {
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const bulkUpdateProgress = useCallback(async (updates: LessonProgressUpdateRequest[]) => {
    setIsProcessing(true);
    setError(null);
    
    try {
      await unifiedProgressAPI.bulkUpdateProgress(updates);
    } catch (err: any) {
      setError(err.message || 'Failed to bulk update progress');
      console.error('Error bulk updating progress:', err);
    } finally {
      setIsProcessing(false);
    }
  }, []);

  return {
    bulkUpdateProgress,
    isProcessing,
    error,
    clearError: () => setError(null)
  };
}
