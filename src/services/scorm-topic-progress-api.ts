import { httpClient } from './api-client';

export interface TopicProgress {
  id: string;
  userId: string;
  courseId: string;
  moduleSlug: string;
  lessonSlug: string;
  topicId: string;
  topicTitle: string;
  completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressPercentage: number;
  timeSpent: number; // in seconds
  score?: number;
  passed?: boolean;
  bookmark?: string;
  contentProgress: Record<string, TopicContentProgress>;
  firstAccessed?: string;
  lastAccessed: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TopicContentProgress {
  type: 'video' | 'reading' | 'quiz' | 'interactive' | 'assignment';
  completed: boolean;
  progressPercentage: number;
  timeSpent: number;
  score?: number;
  lastPosition?: number; // For videos/reading
  attempts?: number; // For quizzes
  lastAccessed: string;
}

export interface UpdateTopicProgressRequest {
  courseId: string;
  moduleSlug: string;
  lessonSlug: string;
  topicId: string;
  topicTitle?: string;
  completionStatus?: 'not_started' | 'in_progress' | 'completed' | 'failed';
  progressPercentage?: number;
  timeSpent?: number;
  score?: number;
  passed?: boolean;
  bookmark?: string;
  contentProgress?: Record<string, Partial<TopicContentProgress>>;
  recalculateLessonProgress?: boolean;
}

export interface TopicProgressSummary {
  courseId: string;
  moduleSlug: string;
  lessonSlug: string;
  totalTopics: number;
  completedTopics: number;
  inProgressTopics: number;
  notStartedTopics: number;
  overallProgressPercentage: number;
  totalTimeSpent: number;
  averageScore: number;
  topics: TopicProgress[];
}

// SCORM Topic Progress API Service
export class ScormTopicProgressAPI {
  
  // Get topic progress for a specific topic
  static async getTopicProgress(courseId: string, moduleSlug: string, lessonSlug: string, topicId: string): Promise<TopicProgress> {
    try {
      const response = await httpClient.get(`/scorm-progress/topics/${courseId}/${moduleSlug}/${lessonSlug}/${topicId}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching topic progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch topic progress');
    }
  }

  // Update topic progress
  static async updateTopicProgress(request: UpdateTopicProgressRequest): Promise<TopicProgress> {
    try {
      const response = await httpClient.put('/scorm-progress/topics/update', request);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error updating topic progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to update topic progress');
    }
  }

  // Get all topic progress for a lesson
  static async getLessonTopicsProgress(courseId: string, moduleSlug: string, lessonSlug: string): Promise<TopicProgressSummary> {
    try {
      const response = await httpClient.get(`/scorm-progress/topics/${courseId}/${moduleSlug}/${lessonSlug}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching lesson topics progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch lesson topics progress');
    }
  }

  // Get all topic progress for a module
  static async getModuleTopicsProgress(courseId: string, moduleSlug: string): Promise<TopicProgressSummary[]> {
    try {
      const response = await httpClient.get(`/scorm-progress/topics/${courseId}/${moduleSlug}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching module topics progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch module topics progress');
    }
  }

  // Get all topic progress for a course
  static async getCourseTopicsProgress(courseId: string): Promise<TopicProgressSummary[]> {
    try {
      const response = await httpClient.get(`/scorm-progress/topics/${courseId}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching course topics progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to fetch course topics progress');
    }
  }

  // Initialize topic progress (create if doesn't exist)
  static async initializeTopicProgress(request: UpdateTopicProgressRequest): Promise<TopicProgress> {
    try {
      const response = await httpClient.post('/scorm-progress/topics/initialize', request);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error initializing topic progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to initialize topic progress');
    }
  }

  // Mark topic as completed
  static async completeTopicProgress(
    courseId: string, 
    moduleSlug: string, 
    lessonSlug: string, 
    topicId: string, 
    score?: number
  ): Promise<TopicProgress> {
    try {
      const response = await httpClient.post('/scorm-progress/topics/complete', {
        courseId,
        moduleSlug,
        lessonSlug,
        topicId,
        score,
        completionStatus: 'completed',
        progressPercentage: 100,
        passed: score ? score >= 70 : true, // Default passing score of 70%
        recalculateLessonProgress: true
      });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error completing topic progress:', error);
      throw new Error(error.response?.data?.message || 'Failed to complete topic progress');
    }
  }
}

// Progress calculation utilities for topics
export class TopicProgressCalculations {
  
  // Generate topic ID from content
  static generateTopicId(moduleSlug: string, lessonSlug: string, contentType: string, contentId: string): string {
    return `topic_${moduleSlug}_${lessonSlug}_${contentType}_${contentId}`;
  }

  // Calculate lesson progress from topics
  static calculateLessonProgressFromTopics(topics: TopicProgress[]): {
    completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
    progressPercentage: number;
    totalTimeSpent: number;
    averageScore: number;
  } {
    if (topics.length === 0) {
      return {
        completionStatus: 'not_started',
        progressPercentage: 0,
        totalTimeSpent: 0,
        averageScore: 0
      };
    }

    const completedTopics = topics.filter(t => t.completionStatus === 'completed');
    const inProgressTopics = topics.filter(t => t.completionStatus === 'in_progress');
    const failedTopics = topics.filter(t => t.completionStatus === 'failed');

    const progressPercentage = Math.round((completedTopics.length / topics.length) * 100);
    const totalTimeSpent = topics.reduce((sum, topic) => sum + topic.timeSpent, 0);
    
    const topicsWithScores = topics.filter(t => t.score !== undefined && t.score !== null);
    const averageScore = topicsWithScores.length > 0 
      ? topicsWithScores.reduce((sum, topic) => sum + (topic.score || 0), 0) / topicsWithScores.length
      : 0;

    let completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
    
    if (completedTopics.length === topics.length) {
      completionStatus = 'completed';
    } else if (failedTopics.length > 0 || inProgressTopics.length > 0 || completedTopics.length > 0) {
      completionStatus = 'in_progress';
    } else {
      completionStatus = 'not_started';
    }

    return {
      completionStatus,
      progressPercentage,
      totalTimeSpent,
      averageScore
    };
  }

  // Calculate module progress from lesson topics
  static calculateModuleProgressFromTopics(lessonTopics: TopicProgressSummary[]): {
    completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
    progressPercentage: number;
    totalTimeSpent: number;
    averageScore: number;
  } {
    if (lessonTopics.length === 0) {
      return {
        completionStatus: 'not_started',
        progressPercentage: 0,
        totalTimeSpent: 0,
        averageScore: 0
      };
    }

    const totalTopics = lessonTopics.reduce((sum, lesson) => sum + lesson.totalTopics, 0);
    const totalCompleted = lessonTopics.reduce((sum, lesson) => sum + lesson.completedTopics, 0);
    const totalInProgress = lessonTopics.reduce((sum, lesson) => sum + lesson.inProgressTopics, 0);
    
    const progressPercentage = totalTopics > 0 ? Math.round((totalCompleted / totalTopics) * 100) : 0;
    const totalTimeSpent = lessonTopics.reduce((sum, lesson) => sum + lesson.totalTimeSpent, 0);
    const averageScore = lessonTopics.reduce((sum, lesson) => sum + lesson.averageScore, 0) / lessonTopics.length;

    let completionStatus: 'not_started' | 'in_progress' | 'completed' | 'failed';
    
    if (totalCompleted === totalTopics && totalTopics > 0) {
      completionStatus = 'completed';
    } else if (totalInProgress > 0 || totalCompleted > 0) {
      completionStatus = 'in_progress';
    } else {
      completionStatus = 'not_started';
    }

    return {
      completionStatus,
      progressPercentage,
      totalTimeSpent,
      averageScore
    };
  }
}
