import { httpClient } from "@/config/http-client";

// Unified Progress API Types
export interface UnifiedCourseProgress {
  id: string;
  userId: string;
  courseId: string;
  
  // Course-level progress
  overallProgressPercentage: number;
  overallCompletionStatus: 'not_started' | 'in_progress' | 'completed';
  overallSuccessStatus: 'unknown' | 'passed' | 'failed';
  totalLessons: number;
  completedLessons: number;
  inProgressLessons: number;
  notStartedLessons: number;
  totalTimeSpent: number;
  
  // JSONB fields for flexible data
  lessonProgress: Record<string, LessonProgressData>;
  contentProgress: Record<string, ContentProgressData>;
  scormSessions: Record<string, ScormSessionData>;
  
  // Current state
  currentLessonSlug?: string;
  currentModuleSlug?: string;
  suspendData?: string;
  bookmark?: string;
  
  // Timestamps
  firstAccessed?: string;
  lastAccessed?: string;
  completedAt?: string;
  
  // Metadata
  metadata: Record<string, any>;
  createdAt: string;
  updatedAt: string;
  // Pre-assessment fields
  preAssessmentRequired?: boolean;
  preAssessmentCompleted?: boolean;
  preAssessmentExamId?: string;
  // Post-assessment fields
  postAssessmentRequired?: boolean;
  postAssessmentCompleted?: boolean;
  postAssessmentExamId?: string;
}

export interface LessonProgressData {
  completionStatus: 'not_started' | 'in_progress' | 'completed';
  progressPercentage: number;
  timeSpent: number;
  firstAccessed?: string;
  lastAccessed?: string;
  completedAt?: string;
  score?: number;
  passed?: boolean;
  contentProgress: Record<string, ContentProgressData>;
  scormData: {
    completionStatus: 'not_attempted' | 'incomplete' | 'completed';
    progressMeasure: number;
  };
}

export interface ContentProgressData {
  type: 'video' | 'reading' | 'quiz' | 'assignment';
  completed: boolean;
  progressPercentage: number;
  timeSpent: number;
  lastAccessed?: string;
  score?: number;
  attempts?: number;
  bookmark?: string;
}

export interface ScormSessionData {
  sessionId: string;
  scoId: string;
  lessonSlug: string;
  sessionStatus: 'active' | 'terminated' | 'suspended';
  completionStatus: 'not_attempted' | 'incomplete' | 'completed';
  progressMeasure: number;
  sessionTime: number;
  totalTime: number;
  createdAt: string;
  lastAccessed: string;
}

export interface VideoProgressRequest {
  courseId: string;
  lessonSlug: string;
  moduleSlug?: string;
  playbackId: string;
  currentTime: number;
  duration: number;
  progressPercentage: number;
  eventType: 'start' | 'progress' | 'pause' | 'complete';
}

export interface LessonProgressUpdateRequest {
  courseId: string;
  lessonSlug: string;
  moduleSlug: string;
  completionStatus?: 'not_started' | 'in_progress' | 'completed';
  progressPercentage?: number;
  timeSpent?: number;
  score?: number;
  passed?: boolean;
  completedAt?: string; // ISO 8601 timestamp when lesson is completed
  contentProgress?: Record<string, ContentProgressData>; // Individual file progress tracking
}

export interface VideoAnalytics {
  totalWatchTime: number;
  averageWatchTime: number;
  completionRate: number;
  totalViews: number;
  lastWatchedPosition: number;
  bookmarks: string[];
}

export interface VideoBookmark {
  playbackId: string;
  currentTime: number;
  duration: number;
  progressPercentage: number;
  lastAccessed: string;
}

// Unified Progress API Service
export class UnifiedProgressAPI {
  private baseUrl = '/unified-progress';

  // Course Progress Summary
  async getCourseProgressSummary(courseId: string): Promise<UnifiedCourseProgress> {
    const response = await httpClient.get(`${this.baseUrl}/courses/${courseId}/summary`);
    return response.data;
  }

  // All Lesson Progress
  async getAllLessonProgress(courseId: string): Promise<Record<string, LessonProgressData>> {
    const response = await httpClient.get(`${this.baseUrl}/courses/${courseId}/lessons`);
    return response.data;
  }

  // Specific Lesson Progress
  async getLessonProgress(courseId: string, lessonSlug: string): Promise<LessonProgressData> {
    const response = await httpClient.get(`${this.baseUrl}/courses/${courseId}/lessons/${lessonSlug}`);
    return response.data;
  }

  // Update Lesson Progress
  async updateLessonProgress(request: LessonProgressUpdateRequest): Promise<LessonProgressData> {
    const response = await httpClient.put(`${this.baseUrl}/lessons/update`, request);
    return response.data;
  }

  // Track Video Progress
  async trackVideoProgress(request: VideoProgressRequest): Promise<void> {
    await httpClient.post(`${this.baseUrl}/video/track`, request);
  }

  // Get Video Analytics
  async getVideoAnalytics(playbackId: string, courseId?: string, lessonSlug?: string): Promise<VideoAnalytics> {
    const params = new URLSearchParams();
    if (courseId) params.append('courseId', courseId);
    if (lessonSlug) params.append('lessonSlug', lessonSlug);
    
    const queryString = params.toString();
    const url = queryString 
      ? `${this.baseUrl}/video/analytics/${playbackId}?${queryString}`
      : `${this.baseUrl}/video/analytics/${playbackId}`;
      
    const response = await httpClient.get(url);
    return response.data;
  }

  // Get Video Bookmark
  async getVideoBookmark(playbackId: string): Promise<VideoBookmark | null> {
    const response = await httpClient.get(`${this.baseUrl}/video/bookmark/${playbackId}`);
    return response.data;
  }

  // Set Video Bookmark
  async setVideoBookmark(playbackId: string, currentTime: number, duration: number): Promise<void> {
    await httpClient.put(`${this.baseUrl}/video/bookmark`, {
      playbackId,
      currentTime,
      duration,
      progressPercentage: (currentTime / duration) * 100,
      lastAccessed: new Date().toISOString()
    });
  }

  // Get Course Analytics (using available endpoints)
  async getCourseAnalytics(courseId: string): Promise<{
    totalTimeSpent: number;
    averageScore: number;
    completionRate: number;
    engagementScore: number;
    lastAccessed: string;
    progressHistory: Array<{
      date: string;
      progressPercentage: number;
      timeSpent: number;
    }>;
  }> {
    // Use course progress summary and lessons data to calculate analytics
    const [courseProgress, lessonProgress] = await Promise.all([
      this.getCourseProgressSummary(courseId),
      this.getAllLessonProgress(courseId)
    ]);

    // Calculate analytics from available data
    const totalTimeSpent = courseProgress.totalTimeSpent;
    const completionRate = courseProgress.overallProgressPercentage;
    const lastAccessed = courseProgress.lastAccessed || new Date().toISOString();
    
    // Calculate average score from lesson progress
    const lessons = Object.values(lessonProgress);
    const scoresWithValues = lessons.filter(lesson => lesson.score !== undefined && lesson.score !== null);
    const averageScore = scoresWithValues.length > 0 
      ? scoresWithValues.reduce((sum, lesson) => sum + (lesson.score || 0), 0) / scoresWithValues.length
      : 0;

    // Calculate engagement score based on completion rate and time spent
    const engagementScore = Math.min(100, (completionRate * 0.7) + (Math.min(totalTimeSpent / 3600, 10) * 3));

    // Generate mock progress history (in real implementation, this would come from a separate endpoint)
    const progressHistory = [
      {
        date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        progressPercentage: Math.max(0, completionRate - 20),
        timeSpent: Math.max(0, totalTimeSpent - 1800)
      },
      {
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
        progressPercentage: Math.max(0, completionRate - 10),
        timeSpent: Math.max(0, totalTimeSpent - 900)
      },
      {
        date: lastAccessed,
        progressPercentage: completionRate,
        timeSpent: totalTimeSpent
      }
    ];

    return {
      totalTimeSpent,
      averageScore,
      completionRate,
      engagementScore,
      lastAccessed,
      progressHistory
    };
  }

  // Get Learning Path Recommendations
  async getLearningPathRecommendations(courseId: string): Promise<{
    recommendedLessons: string[];
    suggestedOrder: string[];
    difficultyLevel: 'beginner' | 'intermediate' | 'advanced';
    estimatedCompletionTime: number;
  }> {
    const response = await httpClient.get(`${this.baseUrl}/courses/${courseId}/recommendations`);
    return response.data;
  }

  // Bulk Update Progress
  async bulkUpdateProgress(updates: LessonProgressUpdateRequest[]): Promise<void> {
    await httpClient.put(`${this.baseUrl}/bulk-update`, { updates });
  }

  // Get Progress History
  async getProgressHistory(courseId: string, limit = 50): Promise<Array<{
    id: string;
    lessonSlug: string;
    action: string;
    progressPercentage: number;
    timeSpent: number;
    timestamp: string;
  }>> {
    const response = await httpClient.get(`${this.baseUrl}/courses/${courseId}/history?limit=${limit}`);
    return response.data;
  }

  // Export Progress Data
  async exportProgressData(courseId: string): Promise<{
    courseProgress: UnifiedCourseProgress;
    lessonProgress: Record<string, LessonProgressData>;
    progressHistory: any[];
    analytics: any;
  }> {
    const response = await httpClient.get(`${this.baseUrl}/courses/${courseId}/export`);
    return response.data;
  }

  // Reset Course Progress
  async resetCourseProgress(courseId: string): Promise<{
    success: boolean;
    message: string;
    data: {
      courseId: string;
      lessonsReset: number;
      resetAt: string;
    };
  }> {
    const response = await httpClient.delete(`${this.baseUrl}/courses/${courseId}/reset`);
    return response.data;
  }
}

// Export singleton instance
export const unifiedProgressAPI = new UnifiedProgressAPI();
