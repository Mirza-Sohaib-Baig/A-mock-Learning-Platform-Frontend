import { httpClient } from "@/config/http-client";

// Types for SCORM Quiz Attempts API
export interface StartScormQuizRequest {
  courseId: string;
  lessonSlug: string;
  moduleSlug: string;
  quizTitle: string;
  scoId: string;
  completionThreshold: number;
}

export interface CompleteScormQuizRequest {
  attemptId: string;
  score: number;
  completionThreshold: number;
  passed: boolean;
  timeSpent: number; // in minutes
  scormData: {
    lesson_location: string;
    lesson_status: string;
    suspend_data: string;
  };
  userResponses: Record<string, {
    answer: string;
    correct: boolean;
  }>;
}

export interface ScormQuizAttempt {
  attemptId: string;
  courseId: string;
  lessonSlug: string;
  moduleSlug: string;
  quizTitle: string;
  scoId: string;
  completionThreshold: number;
  startedAt: string;
  completedAt?: string;
  status: 'in_progress' | 'completed' | 'failed';
  score?: number;
  passed?: boolean;
  timeSpent?: number;
}

// API Service Class
export class ScormQuizAttemptsService {
  private baseUrl = '/scorm-quiz-attempts';

  // Start a SCORM quiz attempt
  async startQuiz(request: StartScormQuizRequest): Promise<ScormQuizAttempt> {
    try {
      console.log('🚀 Starting SCORM quiz attempt:', request);
      const response = await httpClient.post(`${this.baseUrl}/start`, request);
      console.log('✅ SCORM quiz started successfully:', response.data);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('❌ Failed to start SCORM quiz:', error);
      throw new Error(error.response?.data?.message || 'Failed to start quiz attempt');
    }
  }

  // Complete a SCORM quiz attempt
  async completeQuiz(request: CompleteScormQuizRequest): Promise<ScormQuizAttempt> {
    try {
      console.log('🏁 Completing SCORM quiz attempt:', request);
      const response = await httpClient.post(`${this.baseUrl}/complete`, request);
      console.log('✅ SCORM quiz completed successfully:', response.data);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('❌ Failed to complete SCORM quiz:', error);
      throw new Error(error.response?.data?.message || 'Failed to complete quiz attempt');
    }
  }

  // Get quiz attempt by ID
  async getAttempt(attemptId: string): Promise<ScormQuizAttempt> {
    try {
      const response = await httpClient.get(`${this.baseUrl}/${attemptId}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('❌ Failed to get quiz attempt:', error);
      throw new Error(error.response?.data?.message || 'Failed to get quiz attempt');
    }
  }

  // Get quiz review/results by attempt ID
  async getQuizReview(attemptId: string): Promise<any> {
    try {
      const response = await httpClient.get(`${this.baseUrl}/${attemptId}/review`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('❌ Failed to get quiz review:', error);
      throw new Error(error.response?.data?.message || 'Failed to get quiz review');
    }
  }
}

// Export singleton instance
export const scormQuizAttemptsService = new ScormQuizAttemptsService();
