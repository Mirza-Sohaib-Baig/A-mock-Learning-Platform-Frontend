import {
    ScormTopicProgressAPI,
    TopicContentProgress,
    TopicProgress,
    TopicProgressSummary,
    UpdateTopicProgressRequest
} from '@/services/scorm-topic-progress-api';
import { useCallback, useEffect, useState } from 'react';

// Hook for managing topic progress
export function useTopicProgress(
  courseId: string, 
  moduleSlug?: string, 
  lessonSlug?: string, 
  topicId?: string
) {
  const [topicProgress, setTopicProgress] = useState<TopicProgress | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch topic progress
  const fetchTopicProgress = useCallback(async (
    cId?: string, 
    mSlug?: string, 
    lSlug?: string, 
    tId?: string
  ) => {
    const targetCourseId = cId || courseId;
    const targetModuleSlug = mSlug || moduleSlug;
    const targetLessonSlug = lSlug || lessonSlug;
    const targetTopicId = tId || topicId;

    if (!targetCourseId || !targetModuleSlug || !targetLessonSlug || !targetTopicId) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const progress = await ScormTopicProgressAPI.getTopicProgress(
        targetCourseId, 
        targetModuleSlug, 
        targetLessonSlug, 
        targetTopicId
      );
      setTopicProgress(progress);
      return progress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch topic progress';
      setError(errorMessage);
      console.error('Error fetching topic progress:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId, moduleSlug, lessonSlug, topicId]);

  // Update topic progress
  const updateTopicProgress = useCallback(async (updates: Partial<UpdateTopicProgressRequest>) => {
    if (!courseId || !moduleSlug || !lessonSlug || !topicId) {
      throw new Error('Missing required parameters for topic progress update');
    }

    setError(null);

    try {
      const updatedProgress = await ScormTopicProgressAPI.updateTopicProgress({
        courseId,
        moduleSlug,
        lessonSlug,
        topicId,
        ...updates
      });
      
      setTopicProgress(updatedProgress);
      return updatedProgress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to update topic progress';
      setError(errorMessage);
      console.error('Error updating topic progress:', err);
      throw err;
    }
  }, [courseId, moduleSlug, lessonSlug, topicId]);

  // Initialize topic progress
  const initializeTopicProgress = useCallback(async (topicTitle: string) => {
    if (!courseId || !moduleSlug || !lessonSlug || !topicId) {
      throw new Error('Missing required parameters for topic progress initialization');
    }

    setError(null);

    try {
      const initialProgress = await ScormTopicProgressAPI.initializeTopicProgress({
        courseId,
        moduleSlug,
        lessonSlug,
        topicId,
        topicTitle,
        completionStatus: 'not_started',
        progressPercentage: 0,
        timeSpent: 0
      });
      
      setTopicProgress(initialProgress);
      return initialProgress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to initialize topic progress';
      setError(errorMessage);
      console.error('Error initializing topic progress:', err);
      throw err;
    }
  }, [courseId, moduleSlug, lessonSlug, topicId]);

  // Complete topic
  const completeTopicProgress = useCallback(async (score?: number) => {
    if (!courseId || !moduleSlug || !lessonSlug || !topicId) {
      throw new Error('Missing required parameters for topic completion');
    }

    setError(null);

    try {
      const completedProgress = await ScormTopicProgressAPI.completeTopicProgress(
        courseId,
        moduleSlug,
        lessonSlug,
        topicId,
        score
      );
      
      setTopicProgress(completedProgress);
      return completedProgress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to complete topic progress';
      setError(errorMessage);
      console.error('Error completing topic progress:', err);
      throw err;
    }
  }, [courseId, moduleSlug, lessonSlug, topicId]);

  // Update specific content progress within a topic
  const updateTopicContentProgress = useCallback(async (
    contentId: string, 
    contentUpdates: Partial<TopicContentProgress>
  ) => {
    if (!topicProgress) return;

    const updatedContentProgress = {
      ...topicProgress.contentProgress,
      [contentId]: {
        ...topicProgress.contentProgress[contentId],
        ...contentUpdates,
        lastAccessed: new Date().toISOString()
      }
    };

    // Calculate overall topic progress based on content progress
    const contentItems = Object.values(updatedContentProgress);
    const completedItems = contentItems.filter(item => item.completed);
    const progressPercentage = contentItems.length > 0 
      ? Math.round((completedItems.length / contentItems.length) * 100)
      : 0;

    const totalTimeSpent = contentItems.reduce((sum, item) => sum + (item.timeSpent || 0), 0);
    const completionStatus = progressPercentage === 100 ? 'completed' : 
                           progressPercentage > 0 ? 'in_progress' : 'not_started';

    return updateTopicProgress({
      contentProgress: updatedContentProgress,
      progressPercentage,
      timeSpent: totalTimeSpent,
      completionStatus
    });
  }, [topicProgress, updateTopicProgress]);

  // Load topic progress on mount or when parameters change
  useEffect(() => {
    if (courseId && moduleSlug && lessonSlug && topicId) {
      fetchTopicProgress();
    }
  }, [fetchTopicProgress]);

  return {
    topicProgress,
    isLoading,
    error,
    fetchTopicProgress,
    updateTopicProgress,
    initializeTopicProgress,
    completeTopicProgress,
    updateTopicContentProgress,
    clearError: () => setError(null)
  };
}

// Hook for managing lesson topics progress summary
export function useLessonTopicsProgress(courseId: string, moduleSlug?: string, lessonSlug?: string) {
  const [lessonTopicsProgress, setLessonTopicsProgress] = useState<TopicProgressSummary | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch lesson topics progress
  const fetchLessonTopicsProgress = useCallback(async (
    cId?: string, 
    mSlug?: string, 
    lSlug?: string
  ) => {
    const targetCourseId = cId || courseId;
    const targetModuleSlug = mSlug || moduleSlug;
    const targetLessonSlug = lSlug || lessonSlug;

    if (!targetCourseId || !targetModuleSlug || !targetLessonSlug) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const progress = await ScormTopicProgressAPI.getLessonTopicsProgress(
        targetCourseId, 
        targetModuleSlug, 
        targetLessonSlug
      );
      setLessonTopicsProgress(progress);
      return progress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch lesson topics progress';
      setError(errorMessage);
      console.error('Error fetching lesson topics progress:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId, moduleSlug, lessonSlug]);

  // Load lesson topics progress on mount or when parameters change
  useEffect(() => {
    if (courseId && moduleSlug && lessonSlug) {
      fetchLessonTopicsProgress();
    }
  }, [fetchLessonTopicsProgress]);

  return {
    lessonTopicsProgress,
    isLoading,
    error,
    fetchLessonTopicsProgress,
    clearError: () => setError(null)
  };
}

// Hook for managing module topics progress
export function useModuleTopicsProgress(courseId: string, moduleSlug?: string) {
  const [moduleTopicsProgress, setModuleTopicsProgress] = useState<TopicProgressSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch module topics progress
  const fetchModuleTopicsProgress = useCallback(async (cId?: string, mSlug?: string) => {
    const targetCourseId = cId || courseId;
    const targetModuleSlug = mSlug || moduleSlug;

    if (!targetCourseId || !targetModuleSlug) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const progress = await ScormTopicProgressAPI.getModuleTopicsProgress(
        targetCourseId, 
        targetModuleSlug
      );
      setModuleTopicsProgress(progress);
      return progress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch module topics progress';
      setError(errorMessage);
      console.error('Error fetching module topics progress:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId, moduleSlug]);

  // Load module topics progress on mount or when parameters change
  useEffect(() => {
    if (courseId && moduleSlug) {
      fetchModuleTopicsProgress();
    }
  }, [fetchModuleTopicsProgress]);

  return {
    moduleTopicsProgress,
    isLoading,
    error,
    fetchModuleTopicsProgress,
    clearError: () => setError(null)
  };
}

// Hook for managing course topics progress
export function useCourseTopicsProgress(courseId: string) {
  const [courseTopicsProgress, setCourseTopicsProgress] = useState<TopicProgressSummary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch course topics progress
  const fetchCourseTopicsProgress = useCallback(async (cId?: string) => {
    const targetCourseId = cId || courseId;

    if (!targetCourseId) {
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const progress = await ScormTopicProgressAPI.getCourseTopicsProgress(targetCourseId);
      setCourseTopicsProgress(progress);
      return progress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch course topics progress';
      setError(errorMessage);
      console.error('Error fetching course topics progress:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  // Load course topics progress on mount or when courseId changes
  useEffect(() => {
    if (courseId) {
      fetchCourseTopicsProgress();
    }
  }, [fetchCourseTopicsProgress]);

  return {
    courseTopicsProgress,
    isLoading,
    error,
    fetchCourseTopicsProgress,
    clearError: () => setError(null)
  };
}
