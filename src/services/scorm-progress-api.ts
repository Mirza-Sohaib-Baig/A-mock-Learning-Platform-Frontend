import { httpClient } from "@/config/http-client";

// SCORM Progress API Types
export interface ScormSession {
  id: string;
  sessionId: string;
  courseId: string;
  userId: string;
  scoId: string;
  lessonSlug?: string;
  moduleSlug?: string;
  sessionStatus: 'active' | 'terminated' | 'suspended';
  completionStatus: 'not attempted' | 'incomplete' | 'completed' | 'unknown';
  successStatus: 'passed' | 'failed' | 'unknown';
  progressMeasure?: number;
  scoreScaled?: number;
  scoreRaw?: number;
  scoreMin?: number;
  scoreMax?: number;
  sessionTime?: number;
  totalTime?: number;
  lessonLocation?: string;
  suspendData?: string;
  interactions?: ScormInteraction[];
  objectives?: ScormObjective[];
  entry?: 'ab-initio' | 'resume';
  exit?: 'timeout' | 'suspend' | 'logout' | 'normal';
  lessonMode?: 'normal' | 'browse' | 'review';
  credit?: 'credit' | 'no-credit';
  createdAt: string;
  updatedAt: string;
  lastAccessed: string;
}

export interface ScormInteraction {
  id: string;
  type: 'choice' | 'fill-in' | 'long-fill-in' | 'matching' | 'performance' | 'sequencing' | 'likert' | 'numeric' | 'other';
  learnerResponse: string;
  result: 'correct' | 'incorrect' | 'unanticipated' | 'neutral';
  weighting?: number;
  latency?: string;
  description?: string;
  timestamp: string;
}

export interface ScormObjective {
  id: string;
  completionStatus: 'not attempted' | 'incomplete' | 'completed' | 'unknown';
  successStatus: 'passed' | 'failed' | 'unknown';
  progressMeasure?: number;
  description?: string;
}

export interface InitializeSessionRequest {
  courseId: string;
  scoId: string;
  lessonSlug?: string;
  moduleSlug?: string;
  lessonMode?: 'normal' | 'browse' | 'review';
  credit?: 'credit' | 'no-credit';
  completionStatus?: 'not attempted' | 'incomplete' | 'completed' | 'unknown';
  progressMeasure?: number;
  suspendData?: string;
}

export interface UpdateSessionRequest {
  sessionId: string;
  completionStatus?: 'not attempted' | 'incomplete' | 'completed' | 'unknown';
  successStatus?: 'passed' | 'failed' | 'unknown';
  progressMeasure?: number;
  scoreScaled?: number;
  scoreRaw?: number;
  scoreMin?: number;
  scoreMax?: number;
  sessionTime?: number;
  lessonLocation?: string;
  suspendData?: string;
  interactions?: ScormInteraction[];
  objectives?: ScormObjective[];
  exit?: 'timeout' | 'suspend' | 'logout' | 'normal';
  forceCommit?: boolean;
}

export interface TerminateSessionRequest {
  suspendData?: string;
  exit?: 'timeout' | 'suspend' | 'logout' | 'normal';
}

export interface LessonProgress {
  id: string;
  courseId: string;
  userId: string;
  lessonSlug: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressPercentage: number;
  timeSpent: number;
  score?: number;
  passed?: boolean;
  contentProgress: Record<string, ContentProgress>;
  scormData?: any;
  lastAccessed: string;
  createdAt: string;
  updatedAt: string;
}

export interface ContentProgress {
  type: 'video' | 'quiz' | 'reading' | 'assignment' | 'document';
  completed: boolean;
  progressPercentage: number;
  timeSpent: number;
  score?: number;
  attempts?: number;
  lastAccessed: string;
  metadata?: Record<string, any>;
}

export interface UpdateLessonProgressRequest {
  courseId: string;
  lessonSlug: string;
  moduleSlug?: string;
  lessonTitle?: string;
  completionStatus?: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressPercentage?: number;
  timeSpent?: number;
  score?: number;
  passingScore?: number;
  passed?: boolean;
  bookmark?: string;
  contentProgress?: Record<string, Partial<ContentProgress>>;
  scormData?: {
    'cmi.core.lesson_status'?: string;
    'cmi.core.score.raw'?: string;
    'cmi.core.score.max'?: string;
    'cmi.core.score.min'?: string;
    'cmi.core.session_time'?: string;
    'cmi.core.total_time'?: string;
    'cmi.suspend_data'?: string;
  };
  metadata?: {
    device?: string;
    browser?: string;
    completionTrigger?: string;
    studyPattern?: string;
    engagementScore?: number;
  };
  recalculateCourseProgress?: boolean;
}

export interface CourseProgressSummary {
  courseId: string;
  userId: string;
  overallCompletionStatus: 'not attempted' | 'incomplete' | 'completed' | 'failed';
  overallProgressPercentage: number;
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  totalTimeSpent: number;
  lessonCompletionSummary: Record<string, LessonCompletionSummary>;
  contentTypeProgress: Record<string, ContentTypeProgress>;
  lastAccessed: string;
  createdAt: string;
  updatedAt: string;
}

export interface LessonCompletionSummary {
  completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressPercentage: number;
  timeSpent: number;
  score?: number;
  lastAccessed: string;
  completed: boolean;
}

export interface ContentTypeProgress {
  completed: number;
  total: number;
  timeSpent: number;
  averageScore?: number;
}

export interface CourseAnalytics {
  course: {
    courseId: string;
    title: string;
  };
  enrollment: {
    total: number;
    active: number;
    completed: number;
    completionRate: number;
  };
  progress: {
    totalLearners: number;
    completed: number;
    inProgress: number;
    notStarted: number;
    averageProgress: number;
    completionRate: number;
  };
  lessons: LessonAnalytics[];
  time: {
    totalTimeSpent: number;
    averageTimeSpent: number;
  };
}

export interface LessonAnalytics {
  lessonSlug: string;
  totalLearners: number;
  completedLearners: number;
  completionRate: number;
  averageProgress: number;
  averageTimeSpent: number;
}

export interface ActiveSession {
  sessionId: string;
  scoId: string;
  lessonSlug?: string;
  moduleSlug?: string;
  sessionStatus: string;
  lastAccessed: string;
  progressMeasure?: number;
  completionStatus: string;
}

// SCORM Progress API Service
export class ScormProgressAPI {
  // Session Management
  static async initializeSession(request: InitializeSessionRequest): Promise<ScormSession> {
    try {
      const response = await httpClient.post('/scorm-progress/sessions/initialize', request);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error initializing SCORM session:', error);
      
      // If we get a duplicate constraint error, try to get the existing session
      if (error.response?.status === 500 && 
          error.response?.data?.message?.includes('UQ_lesson_progress_user_course_lesson')) {
        console.log('Duplicate lesson progress detected, attempting to get existing session');
        
        try {
          // Try to get the existing session
          const existingSession = await this.getActiveSession(request.courseId, request.scoId);
          if (existingSession) {
            console.log('Found existing session, returning it instead');
            return existingSession;
          }
        } catch (getSessionError) {
          console.error('Failed to get existing session after duplicate error:', getSessionError);
        }
      }
      
      throw new Error(error.response?.data?.message || 'Failed to initialize SCORM session');
    }
  }

  static async updateSession(request: UpdateSessionRequest): Promise<ScormSession> {
    try {
      console.log('🔄 Updating SCORM session:', {
        sessionId: request.sessionId,
        completionStatus: request.completionStatus,
        progressMeasure: request.progressMeasure,
        sessionTime: request.sessionTime,
        lessonLocation: request.lessonLocation
      });
      
      const response = await httpClient.put('/scorm-progress/sessions/update', request);
      
      console.log('✅ SCORM session updated successfully:', {
        sessionId: request.sessionId,
        response: response.data
      });
      
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('❌ Error updating SCORM session:', {
        request,
        error: error.response?.data || error.message
      });
      throw new Error(error.response?.data?.message || 'Failed to update SCORM session');
    }
  }

  static async terminateSession(sessionId: string, request?: TerminateSessionRequest): Promise<void> {
    try {
      await httpClient.post(`/scorm-progress/sessions/${sessionId}/terminate`, request || {});
    } catch (error: any) {
      console.error('Error terminating SCORM session:', error);
      throw new Error(error.response?.data?.message || 'Failed to terminate SCORM session');
    }
  }

  static async getActiveSession(courseId: string, scoId?: string): Promise<ScormSession | null> {
    try {
      const params = scoId ? { courseId, scoId } : { courseId };
      const response = await httpClient.get('/scorm-progress/sessions/active', { params });
      return response.data.data || response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null; // No active session found
      }
      console.error('Error fetching active session:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch active session');
    }
  }

  static async getActiveSessions(courseId: string): Promise<ActiveSession[]> {
    try {
      const response = await httpClient.get('/scorm-progress/sessions/active', {
        params: { courseId }
      });
      return response.data.data || response.data || [];
    } catch (error: any) {
      console.error('Error fetching active sessions:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch active sessions');
    }
  }

  // Lesson Progress Management
  static async updateLessonProgress(request: UpdateLessonProgressRequest): Promise<LessonProgress> {
    try {
      console.log('📚 Updating lesson progress:', {
        courseId: request.courseId,
        lessonSlug: request.lessonSlug,
        moduleSlug: request.moduleSlug,
        lessonTitle: request.lessonTitle,
        completionStatus: request.completionStatus,
        progressPercentage: request.progressPercentage,
        timeSpent: request.timeSpent,
        contentProgress: Object.keys(request.contentProgress || {}),
        recalculateCourseProgress: request.recalculateCourseProgress
      });
      
      const response = await httpClient.put('/scorm-progress/lessons/update', request);
      
      console.log('✅ Lesson progress updated successfully:', {
        lessonSlug: request.lessonSlug,
        response: response.data
      });
      
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('❌ Error updating lesson progress:', {
        request,
        error: error.response?.data || error.message
      });
      throw new Error(error.response?.data?.message || 'Failed to update lesson progress');
    }
  }

  // Note: This method fetches individual lesson progress
  // Consider using getAllLessonProgress() for better performance when fetching multiple lessons
  static async getLessonProgress(courseId: string, lessonSlug: string): Promise<LessonProgress | null> {
    try {
      console.warn(`Individual lesson progress fetch for ${lessonSlug} - consider using bulk fetch`);
      const response = await httpClient.get(`/scorm-progress/courses/${courseId}/lessons/${lessonSlug}`);
      return response.data.data || response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null; // No progress found
      }
      console.error('Error fetching lesson progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch lesson progress');
    }
  }

  static async getAllLessonProgress(courseId: string): Promise<LessonProgress[]> {
    try {
      const response = await httpClient.get(`/scorm-progress/courses/${courseId}/lessons`);
      return response.data.data || response.data || [];
    } catch (error: any) {
      console.error('Error fetching all lesson progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch lesson progress');
    }
  }

  // Course Progress Summary
  static async getCourseProgressSummary(courseId: string): Promise<CourseProgressSummary | null> {
    try {
      const response = await httpClient.get(`/scorm-progress/courses/${courseId}/summary`);
      return response.data.data || response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null; // No progress found
      }
      console.error('Error fetching course progress summary:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch course progress summary');
    }
  }

  // Reporting & Analytics
  static async getCourseAnalytics(courseId: string): Promise<CourseAnalytics> {
    try {
      const response = await httpClient.get(`/scorm-reporting/courses/${courseId}/analytics`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching course analytics:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch course analytics');
    }
  }

  static async getLearnerProgressReport(courseId: string): Promise<any> {
    try {
      const response = await httpClient.get(`/scorm-reporting/courses/${courseId}/learners`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching learner progress report:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch learner progress report');
    }
  }

  static async getIndividualLearnerProgress(learnerId?: string): Promise<any> {
    try {
      const endpoint = learnerId 
        ? `/scorm-reporting/learners/${learnerId}/progress`
        : '/scorm-reporting/learners/me/progress';
      const response = await httpClient.get(endpoint);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching individual learner progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch learner progress');
    }
  }

  static async exportProgressData(courseId: string, format: 'csv' | 'json' = 'json', includeDetails = false): Promise<Blob> {
    try {
      const response = await httpClient.get(`/scorm-reporting/export/course/${courseId}/progress`, {
        params: { format, includeDetails },
        responseType: 'blob'
      });
      return response.data;
    } catch (error: any) {
      console.error('Error exporting progress data:', error);
      throw new Error(error.response?.data?.message || 'Failed to export progress data');
    }
  }

  // Debug & Health
  static async getSystemHealth(): Promise<any> {
    try {
      const response = await httpClient.get('/scorm-reporting/system/health');
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching system health:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch system health');
    }
  }

  static async testConnectivity(): Promise<any> {
    try {
      const response = await httpClient.get('/scorm-progress/debug/test');
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error testing connectivity:', error);
      throw new Error(error.response?.data?.message || 'Failed to test connectivity');
    }
  }
}

// Utility functions for progress calculations
export const ProgressCalculations = {
  // Calculate progress based on equal weighting
  calculateEqualWeightedProgress: (lessons: LessonProgress[]): number => {
    if (lessons.length === 0) return 0;
    const completedLessons = lessons.filter(lesson => lesson.completionStatus === 'completed').length;
    return Math.round((completedLessons / lessons.length) * 100);
  },

  // Calculate progress based on time weighting
  calculateTimeWeightedProgress: (lessons: LessonProgress[], estimatedTimes: Record<string, number>): number => {
    if (lessons.length === 0) return 0;
    
    let totalEstimatedTime = 0;
    let completedTime = 0;

    lessons.forEach(lesson => {
      const estimatedTime = estimatedTimes[lesson.lessonSlug] || 1800; // Default 30 minutes
      totalEstimatedTime += estimatedTime;
      
      if (lesson.completionStatus === 'completed') {
        completedTime += estimatedTime;
      }
    });

    return totalEstimatedTime > 0 ? Math.round((completedTime / totalEstimatedTime) * 100) : 0;
  },

  // Calculate progress based on content type weighting
  calculateContentTypeWeightedProgress: (lessons: LessonProgress[], contentWeights: Record<string, number>): number => {
    if (lessons.length === 0) return 0;

    let totalWeight = 0;
    let completedWeight = 0;

    lessons.forEach(lesson => {
      // Calculate lesson weight based on content types
      let lessonWeight = 0;
      Object.entries(lesson.contentProgress || {}).forEach(([_, content]) => {
        const weight = contentWeights[content.type] || 1;
        lessonWeight += weight;
      });

      totalWeight += lessonWeight;

      if (lesson.completionStatus === 'completed') {
        completedWeight += lessonWeight;
      }
    });

    return totalWeight > 0 ? Math.round((completedWeight / totalWeight) * 100) : 0;
  },

  // Generate SCO ID for SCORM sessions
  generateScoId: (courseId: string, lessonSlug: string, contentType: string, contentId?: string): string => {
    const parts = ['sco', lessonSlug, contentType];
    if (contentId) {
      parts.push(contentId);
    }
    return parts.join('_');
  },

  // Validate progress measure (0-1 range)
  validateProgressMeasure: (progress: number): number => {
    return Math.max(0, Math.min(1, progress));
  },

  // Validate score against min/max values
  validateScore: (score: number, min = 0, max = 100): number => {
    return Math.max(min, Math.min(max, score));
  },

  // Convert time to SCORM duration format (PT[hours]H[minutes]M[seconds]S)
  convertToScormDuration: (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    let duration = 'PT';
    if (hours > 0) duration += `${hours}H`;
    if (minutes > 0) duration += `${minutes}M`;
    if (secs > 0) duration += `${secs}S`;

    return duration === 'PT' ? 'PT0S' : duration;
  },

  // Parse SCORM duration format to seconds
  parseScormDuration: (duration: string): number => {
    const match = duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return 0;

    const hours = parseInt(match[1] || '0');
    const minutes = parseInt(match[2] || '0');
    const seconds = parseInt(match[3] || '0');

    return hours * 3600 + minutes * 60 + seconds;
  }
};
