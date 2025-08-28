import { httpClient } from "@/config/http-client";

// Types based on the SCORM Quiz Integration Guide
export interface ScormQuizAttempt {
  attemptId: string;
  courseId: string;
  userId: string;
  lessonSlug: string;
  moduleSlug: string;
  quizTitle: string;
  scoId: string;
  attemptNumber: number;
  status: 'started' | 'in_progress' | 'completed' | 'cancelled' | 'expired';
  startedAt: Date;
  completedAt?: Date;
  score?: number;
  completionThreshold?: number;
  passed?: boolean;
  timeSpent?: number;
  metadata?: {
    browser?: string;
    platform?: string;
    [key: string]: any;
  };
  scormData?: {
    lesson_location?: string;
    suspend_data?: string;
    lesson_status?: string;
    [key: string]: any;
  };
  userResponses?: {
    [questionId: string]: {
      answer: string;
      correct: boolean;
    };
  };
}

export interface StartScormQuizRequest {
  courseId: string;
  lessonSlug: string;
  moduleSlug: string;
  quizTitle: string;
  scoId: string;
  metadata?: {
    browser?: string;
    platform?: string;
    [key: string]: any;
  };
}

export interface CompleteScormQuizRequest {
  attemptId: string;
  score: number;
  completionThreshold: number;
  passed: boolean;
  timeSpent: number;
  scormData?: {
    lesson_location?: string;
    suspend_data?: string;
    lesson_status?: string;
    [key: string]: any;
  };
  userResponses?: {
    [questionId: string]: {
      answer: string;
      correct: boolean;
    };
  };
}

// API Service Class
export class ScormQuizAttemptsService {
  private baseUrl = '/scorm-quiz-attempts';

  // Start a new SCORM quiz attempt
  async startQuiz(request: StartScormQuizRequest): Promise<any> {
    const response = await httpClient.post(`${this.baseUrl}/start`, request);
    return response.data;
  }

  // Complete a SCORM quiz attempt
  async completeQuiz(request: CompleteScormQuizRequest): Promise<any> {
    const response = await httpClient.post(`${this.baseUrl}/complete`, request);
    return response.data;
  }
}

// Export singleton instance
export const scormQuizAttemptsService = new ScormQuizAttemptsService(); 