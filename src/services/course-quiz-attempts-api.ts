import { httpClient } from "@/config/http-client";

// Types for Quiz Review API (matching actual API response)
export interface QuizReviewResponse {
  code: number;
  status: string;
  message: string;
  data: {
    attemptId: string;
    quiz: {
      quizTitle: string;
      lessonSlug: string;
      moduleSlug: string;
      scoId: string;
      completionThreshold: string;
    };
    course: {
      courseId: string;
      title: string;
    };
    attempt: {
      attemptNumber: number;
      startedAt: string;
      completedAt: string;
      timeSpent: number;
      status: string;
    };
    results: {
      score: number;
      maxScore: number;
      percentage: number;
      passed: boolean;
      totalQuestions: number;
      correctAnswers: number;
      incorrectAnswers: number;
    };
    questions: QuizReviewQuestion[];
    scormData: {
      suspend_data: string;
      lesson_status: string;
      lesson_location: string;
    };
    metadata: {
      browser: string;
      platform: string;
      contentType: string;
    };
  };
}

export interface QuizReviewQuestion {
  questionId: string;
  questionText: string;
  options: Record<string, string>; // e.g., {"A": "option text", "B": "option text"}
  userAnswer: {
    answer: string;
    correct: boolean;
  };
  correctAnswer: {
    answer: string[];
    explanation: string;
  };
  isCorrect: boolean;
  points: number;
}

// API Service Class
export class CourseQuizAttemptsService {
  private baseUrl = '/scorm-quiz-attempts';

  // Get quiz review/results by attempt ID
  async getQuizReview(attemptId: string): Promise<QuizReviewResponse['data']> {
    const response = await httpClient.get(`${this.baseUrl}/${attemptId}/review`);
    return response.data.data; // Return the data portion of the API response
  }
}

// Export singleton instance
export const courseQuizAttemptsService = new CourseQuizAttemptsService();