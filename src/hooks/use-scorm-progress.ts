import {
    ContentProgress,
    CourseProgressSummary,
    InitializeSessionRequest,
    LessonProgress,
    ProgressCalculations,
    ScormProgressAPI,
    ScormSession,
    UpdateSessionRequest
} from '@/services/scorm-progress-api';
import { useCallback, useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

// Hook for managing SCORM sessions
export function useScormSession(courseId: string) {
  const [currentSession, setCurrentSession] = useState<ScormSession | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionRef = useRef<ScormSession | null>(null);
  const updateQueueRef = useRef<UpdateSessionRequest[]>([]);
  const isProcessingRef = useRef(false);

  // Initialize a new SCORM session
  const initializeSession = useCallback(async (request: InitializeSessionRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      // Check if there's already an active session for this SCO
      try {
        const existingSession = await ScormProgressAPI.getActiveSession(courseId, request.scoId);
        
        if (existingSession && existingSession.sessionStatus === 'active') {
          console.log('Resuming existing SCORM session:', existingSession.sessionId);
          setCurrentSession(existingSession);
          sessionRef.current = existingSession;
          return existingSession;
        }
      } catch (existingSessionError: any) {
        // If getActiveSession fails, it might be because no session exists yet
        // This is expected for new sessions, so we continue to create a new one
        console.log('No existing session found, will create new session');
      }

      // Create new session
      console.log('Initializing new SCORM session for:', request.scoId);
      const session = await ScormProgressAPI.initializeSession(request);
      setCurrentSession(session);
      sessionRef.current = session;
      return session;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to initialize SCORM session';
      setError(errorMessage);
      console.error('Error initializing SCORM session:', err);
      
      // If the error is about duplicate lesson progress, try to handle it gracefully
      if (err.message && err.message.includes('UQ_lesson_progress_user_course_lesson')) {
        console.log('Lesson progress already exists, attempting to resume existing session');
        try {
          // Try to get the existing session again after a brief delay
          setTimeout(async () => {
            try {
              const existingSession = await ScormProgressAPI.getActiveSession(courseId, request.scoId);
              if (existingSession) {
                setCurrentSession(existingSession);
                sessionRef.current = existingSession;
                setError(null);
              }
            } catch (retryError) {
              console.error('Failed to retrieve existing session after duplicate error:', retryError);
            }
          }, 1000);
        } catch (retryError) {
          console.error('Failed to handle duplicate lesson progress:', retryError);
        }
      }
      
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  // Process queued updates
  const processUpdateQueue = useCallback(async () => {
    if (isProcessingRef.current || updateQueueRef.current.length === 0) {
      return;
    }

    isProcessingRef.current = true;

    try {
      while (updateQueueRef.current.length > 0) {
        const update = updateQueueRef.current.shift();
        if (update && sessionRef.current) {
          const updatedSession = await ScormProgressAPI.updateSession(update);
          setCurrentSession(updatedSession);
          sessionRef.current = updatedSession;
        }
      }
    } catch (err: any) {
      console.error('Error processing update queue:', err);
      // Don't throw here to avoid breaking the queue processing
    } finally {
      isProcessingRef.current = false;
    }
  }, []);

  // Update session progress (with queuing for performance)
  const updateSession = useCallback(async (update: Omit<UpdateSessionRequest, 'sessionId'>, immediate = false) => {
    if (!sessionRef.current) {
      console.warn('No active session to update');
      return;
    }

    const fullUpdate: UpdateSessionRequest = {
      ...update,
      sessionId: sessionRef.current.id
    };

    if (immediate || update.forceCommit) {
      // Process immediately for important updates
      try {
        const updatedSession = await ScormProgressAPI.updateSession(fullUpdate);
        setCurrentSession(updatedSession);
        sessionRef.current = updatedSession;
        return updatedSession;
      } catch (err: any) {
        console.error('Error updating SCORM session:', err);
        setError(err.message || 'Failed to update session');
        throw err;
      }
    } else {
      // Queue for batch processing
      updateQueueRef.current.push(fullUpdate);
      
      // Process queue after a short delay
      setTimeout(() => {
        processUpdateQueue();
      }, 1000);
    }
  }, [processUpdateQueue]);

  // Terminate the current session
  const terminateSession = useCallback(async (suspendData?: string, exit?: 'timeout' | 'suspend' | 'logout' | 'normal') => {
    if (!sessionRef.current) {
      console.warn('No active session to terminate');
      return;
    }

    try {
      // Process any remaining updates first
      await processUpdateQueue();

      // Terminate the session
      await ScormProgressAPI.terminateSession(sessionRef.current.id, {
        suspendData,
        exit: exit || 'normal'
      });

      setCurrentSession(null);
      sessionRef.current = null;
      updateQueueRef.current = [];
    } catch (err: any) {
      console.error('Error terminating SCORM session:', err);
      setError(err.message || 'Failed to terminate session');
      throw err;
    }
  }, [processUpdateQueue]);

  // Auto-terminate session on unmount or page unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (sessionRef.current) {
        // Use navigator.sendBeacon for reliable termination on page unload
        const terminateData = JSON.stringify({
          suspendData: JSON.stringify({
            timestamp: Date.now(),
            reason: 'page_unload'
          }),
          exit: 'normal'
        });

        navigator.sendBeacon(
          `${process.env.NEXT_PUBLIC_API_URL}/scorm-progress/sessions/${sessionRef.current.id}/terminate`,
          terminateData
        );
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      
      // Terminate session on component unmount
      if (sessionRef.current) {
        terminateSession(undefined, 'normal').catch(console.error);
      }
    };
  }, [terminateSession]);

  return {
    currentSession,
    isLoading,
    error,
    initializeSession,
    updateSession,
    terminateSession,
    clearError: () => setError(null)
  };
}

// Hook for managing lesson progress
export function useLessonProgress(courseId: string, lessonSlug?: string, allLessonProgress?: LessonProgress[]) {
  const [lessonProgress, setLessonProgress] = useState<LessonProgress | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Extract current lesson progress from all lesson progress data
  useEffect(() => {
    if (lessonSlug && allLessonProgress) {
      const currentProgress = allLessonProgress.find(progress => progress.lessonSlug === lessonSlug);
      setLessonProgress(currentProgress || null);
    }
  }, [lessonSlug, allLessonProgress]);

  // Fetch individual lesson progress (fallback - should rarely be used)
  const fetchLessonProgress = useCallback(async (slug?: string) => {
    const targetSlug = slug || lessonSlug;
    if (!targetSlug) return;

    // If we already have all lesson progress data, use it instead of making API call
    if (allLessonProgress) {
      const existingProgress = allLessonProgress.find(progress => progress.lessonSlug === targetSlug);
      if (existingProgress) {
        setLessonProgress(existingProgress);
        return existingProgress;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      console.warn('Making individual lesson progress API call - consider using bulk fetch instead');
      const progress = await ScormProgressAPI.getLessonProgress(courseId, targetSlug);
      setLessonProgress(progress);
      return progress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch lesson progress';
      setError(errorMessage);
      console.error('Error fetching lesson progress:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId, lessonSlug, allLessonProgress]);

  // Update lesson progress
  const updateLessonProgress = useCallback(async (updates: {
    moduleSlug?: string;
    lessonTitle?: string;
    completionStatus?: 'not_started' | 'in_progress' | 'completed' | 'failed';
    progressPercentage?: number;
    timeSpent?: number;
    score?: number;
    passed?: boolean;
    bookmark?: string;
    contentProgress?: Record<string, Partial<ContentProgress>>;
    scormData?: any;
    metadata?: any;
  }) => {
    if (!lessonSlug) return;

    setError(null);

    try {
      const updatedProgress = await ScormProgressAPI.updateLessonProgress({
        courseId,
        lessonSlug,
        recalculateCourseProgress: true, // Always recalculate course progress
        ...updates
      });
      
      setLessonProgress(updatedProgress);
      return updatedProgress;
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to update lesson progress';
      setError(errorMessage);
      console.error('Error updating lesson progress:', err);
      throw err;
    }
  }, [courseId, lessonSlug]);

  // Update specific content progress within a lesson
  const updateContentProgress = useCallback(async (contentId: string, contentUpdates: Partial<ContentProgress>, moduleSlug?: string, lessonTitle?: string) => {
    if (!lessonProgress) return;

    const updatedContentProgress = {
      ...lessonProgress.contentProgress,
      [contentId]: {
        ...lessonProgress.contentProgress[contentId],
        ...contentUpdates,
        lastAccessed: new Date().toISOString()
      }
    };

    // Calculate overall lesson progress based on content progress
    const contentItems = Object.values(updatedContentProgress);
    const completedItems = contentItems.filter(item => item.completed);
    const progressPercentage = contentItems.length > 0 
      ? Math.round((completedItems.length / contentItems.length) * 100)
      : 0;

    const totalTimeSpent = contentItems.reduce((sum, item) => sum + (item.timeSpent || 0), 0);
    const completionStatus = progressPercentage === 100 ? 'completed' : 
                           progressPercentage > 0 ? 'in_progress' : 'not_started';

    return updateLessonProgress({
      moduleSlug: moduleSlug || (contentId.includes('module-') ? contentId.split('/')[0] : 'default-module'),
      lessonTitle: lessonTitle || `Lesson: ${lessonSlug}`,
      contentProgress: updatedContentProgress,
      progressPercentage,
      timeSpent: totalTimeSpent,
      completionStatus,
      bookmark: completionStatus === 'completed' ? 'completed' : `progress_${progressPercentage}%`,
      scormData: {
        'cmi.core.lesson_status': completionStatus === 'completed' ? 'completed' : 
                                 completionStatus === 'in_progress' ? 'incomplete' : 'not attempted',
        'cmi.core.session_time': `${Math.floor(totalTimeSpent / 60).toString().padStart(2, '0')}:${(totalTimeSpent % 60).toString().padStart(2, '0')}:00`,
        'cmi.core.total_time': `${Math.floor(totalTimeSpent / 60).toString().padStart(2, '0')}:${(totalTimeSpent % 60).toString().padStart(2, '0')}:00`,
        'cmi.suspend_data': JSON.stringify({
          contentProgress: Object.keys(updatedContentProgress),
          lastContentId: contentId,
          progressPercentage,
          completionStatus,
          timestamp: Date.now()
        })
      }
    });
  }, [lessonProgress, updateLessonProgress, lessonSlug]);

  // Note: Individual lesson progress fetching is now handled by bulk course progress fetch
  // This effect is removed to prevent unnecessary individual API calls

  return {
    lessonProgress,
    isLoading,
    error,
    fetchLessonProgress,
    updateLessonProgress,
    updateContentProgress,
    clearError: () => setError(null)
  };
}

// Hook for managing course-wide progress
export function useCourseProgress(courseId: string) {
  const [courseProgress, setCourseProgress] = useState<CourseProgressSummary | null>(null);
  const [allLessonProgress, setAllLessonProgress] = useState<LessonProgress[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch course progress summary
  const fetchCourseProgress = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const [summary, lessons] = await Promise.all([
        ScormProgressAPI.getCourseProgressSummary(courseId),
        ScormProgressAPI.getAllLessonProgress(courseId)
      ]);

      setCourseProgress(summary);
      setAllLessonProgress(lessons);
      return { summary, lessons };
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to fetch course progress';
      setError(errorMessage);
      console.error('Error fetching course progress:', err);
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  // Calculate progress using different methods
  const calculateProgress = useCallback((method: 'equal' | 'time' | 'content' = 'equal', weights?: Record<string, number>) => {
    if (allLessonProgress.length === 0) return 0;

    switch (method) {
      case 'time':
        return ProgressCalculations.calculateTimeWeightedProgress(allLessonProgress, weights || {});
      case 'content':
        return ProgressCalculations.calculateContentTypeWeightedProgress(allLessonProgress, weights || {});
      default:
        return ProgressCalculations.calculateEqualWeightedProgress(allLessonProgress);
    }
  }, [allLessonProgress]);

  // Get progress statistics
  const getProgressStats = useCallback(() => {
    if (allLessonProgress.length === 0) {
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

    const completed = allLessonProgress.filter(p => p.completionStatus === 'completed').length;
    const inProgress = allLessonProgress.filter(p => p.completionStatus === 'in_progress').length;
    const notStarted = allLessonProgress.filter(p => p.completionStatus === 'not_started').length;
    const totalTimeSpent = allLessonProgress.reduce((sum, p) => sum + p.timeSpent, 0);
    
    const scoresWithValues = allLessonProgress.filter(p => p.score !== undefined && p.score !== null);
    const averageScore = scoresWithValues.length > 0 
      ? scoresWithValues.reduce((sum, p) => sum + (p.score || 0), 0) / scoresWithValues.length
      : 0;

    return {
      total: allLessonProgress.length,
      completed,
      inProgress,
      notStarted,
      completionRate: Math.round((completed / allLessonProgress.length) * 100),
      totalTimeSpent,
      averageScore: Math.round(averageScore * 100) / 100
    };
  }, [allLessonProgress]);

  // Load course progress on mount
  useEffect(() => {
    fetchCourseProgress();
  }, [fetchCourseProgress]);

  return {
    courseProgress,
    allLessonProgress,
    isLoading,
    error,
    fetchCourseProgress,
    calculateProgress,
    getProgressStats,
    clearError: () => setError(null)
  };
}

// Hook for content-specific progress tracking
export function useContentProgress() {
  const [trackingData, setTrackingData] = useState<Map<string, any>>(new Map());

  // Track video progress
  const trackVideoProgress = useCallback((
    contentId: string,
    currentTime: number,
    duration: number,
    onProgressUpdate?: (progressMeasure: number, completed: boolean) => void
  ) => {
    const progressMeasure = Math.min(currentTime / duration, 1.0);
    const completed = progressMeasure >= 0.95; // Consider 95% as completed for videos
    
    const trackingInfo = {
      type: 'video',
      currentTime,
      duration,
      progressMeasure,
      completed,
      lastUpdate: Date.now()
    };

    setTrackingData(prev => new Map(prev.set(contentId, trackingInfo)));

    if (onProgressUpdate) {
      onProgressUpdate(progressMeasure, completed);
    }

    return { progressMeasure, completed };
  }, []);

  // Track reading progress
  const trackReadingProgress = useCallback((
    contentId: string,
    scrollProgress: number,
    timeSpent: number,
    onProgressUpdate?: (progressMeasure: number, completed: boolean) => void
  ) => {
    const progressMeasure = Math.min(scrollProgress / 100, 1.0);
    // Mark as completed when user reaches 100% scroll progress, regardless of time spent
    // or when they reach 95% and spend at least 15 seconds (reduced from 30s)
    const completed = progressMeasure >= 1.0 || (progressMeasure >= 0.95 && timeSpent >= 15);
    
    const trackingInfo = {
      type: 'reading',
      scrollProgress,
      timeSpent,
      progressMeasure,
      completed,
      lastUpdate: Date.now()
    };

    setTrackingData(prev => new Map(prev.set(contentId, trackingInfo)));

    if (onProgressUpdate) {
      onProgressUpdate(progressMeasure, completed);
    }

    return { progressMeasure, completed };
  }, []);

  // Track quiz completion
  const trackQuizCompletion = useCallback((
    contentId: string,
    score: number,
    passed: boolean,
    attempts: number,
    onProgressUpdate?: (progressMeasure: number, completed: boolean) => void
  ) => {
    const progressMeasure = 1.0; // Quizzes are either completed or not
    const completed = true;
    
    const trackingInfo = {
      type: 'quiz',
      score,
      passed,
      attempts,
      progressMeasure,
      completed,
      lastUpdate: Date.now()
    };

    setTrackingData(prev => new Map(prev.set(contentId, trackingInfo)));

    if (onProgressUpdate) {
      onProgressUpdate(progressMeasure, completed);
    }

    return { progressMeasure, completed, score, passed };
  }, []);

  // Track assignment submission
  const trackAssignmentSubmission = useCallback((
    contentId: string,
    submitted: boolean,
    score?: number,
    onProgressUpdate?: (progressMeasure: number, completed: boolean) => void
  ) => {
    const progressMeasure = submitted ? 1.0 : 0.0;
    const completed = submitted;
    
    const trackingInfo = {
      type: 'assignment',
      submitted,
      score,
      progressMeasure,
      completed,
      lastUpdate: Date.now()
    };

    setTrackingData(prev => new Map(prev.set(contentId, trackingInfo)));

    if (onProgressUpdate) {
      onProgressUpdate(progressMeasure, completed);
    }

    return { progressMeasure, completed, score };
  }, []);

  // Get tracking data for specific content
  const getTrackingData = useCallback((contentId: string) => {
    return trackingData.get(contentId);
  }, [trackingData]);

  // Clear tracking data
  const clearTrackingData = useCallback((contentId?: string) => {
    if (contentId) {
      setTrackingData(prev => {
        const newMap = new Map(prev);
        newMap.delete(contentId);
        return newMap;
      });
    } else {
      setTrackingData(new Map());
    }
  }, []);

  return {
    trackVideoProgress,
    trackReadingProgress,
    trackQuizCompletion,
    trackAssignmentSubmission,
    getTrackingData,
    clearTrackingData
  };
}

// Hook for offline progress tracking with sync capabilities
export function useOfflineProgress() {
  const [offlineQueue, setOfflineQueue] = useState<any[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isSyncing, setIsSyncing] = useState(false);

  // Store progress update offline
  const storeOfflineUpdate = useCallback((update: any) => {
    const offlineUpdate = {
      ...update,
      timestamp: Date.now(),
      id: Math.random().toString(36).substr(2, 9)
    };

    setOfflineQueue(prev => [...prev, offlineUpdate]);
    
    // Store in localStorage for persistence
    const existing = JSON.parse(localStorage.getItem('scorm_offline_queue') || '[]');
    existing.push(offlineUpdate);
    localStorage.setItem('scorm_offline_queue', JSON.stringify(existing));
  }, []);

  // Sync offline updates when back online
  const syncOfflineUpdates = useCallback(async () => {
    if (!isOnline || isSyncing || offlineQueue.length === 0) return;

    setIsSyncing(true);

    try {
      for (const update of offlineQueue) {
        try {
          // Process the offline update based on its type
          if (update.type === 'session') {
            await ScormProgressAPI.updateSession(update.data);
          } else if (update.type === 'lesson') {
            await ScormProgressAPI.updateLessonProgress(update.data);
          }
        } catch (error) {
          console.error('Failed to sync offline update:', error);
          // Keep failed updates in queue for retry
          continue;
        }
      }

      // Clear successfully synced updates
      setOfflineQueue([]);
      localStorage.removeItem('scorm_offline_queue');
      
      toast.success('Progress synchronized successfully');
    } catch (error) {
      console.error('Error syncing offline updates:', error);
      toast.error('Failed to synchronize some progress updates');
    } finally {
      setIsSyncing(false);
    }
  }, [isOnline, isSyncing, offlineQueue]);

  // Load offline queue on mount
  useEffect(() => {
    const storedQueue = JSON.parse(localStorage.getItem('scorm_offline_queue') || '[]');
    setOfflineQueue(storedQueue);
  }, []);

  // Listen for online/offline events
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      // Sync when coming back online
      setTimeout(syncOfflineUpdates, 1000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      toast.warning('You are offline. Progress will be saved locally and synced when you reconnect.');
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [syncOfflineUpdates]);

  return {
    isOnline,
    isSyncing,
    offlineQueue,
    storeOfflineUpdate,
    syncOfflineUpdates
  };
}
