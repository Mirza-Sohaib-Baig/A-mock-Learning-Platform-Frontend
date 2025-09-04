import { httpClient } from "@/config/http-client";

// Types for exam review
export interface QuestionOption {
  [key: string]: string;
}

export interface CorrectAnswer {
  answer: string;
  explanation?: string;
}

export interface ReviewQuestion {
  questionId: string;
  order: number;
  questionText: string;
  questionType: string;
  options?: QuestionOption;
  maxPoints: number;
  pointsEarned: number;
  userAnswer: string | null;
  correctAnswer: CorrectAnswer;
  isCorrect: boolean;
  explanation?: string;
  timeSpent?: number;
}

export interface ExamReviewData {
  instanceId: string;
  exam: {
    examId: string;
    title: string;
    description?: string;
    passingScore: number;
    examType: string;
    examCategory: string;
  };
  course?: {
    courseId: string;
    title: string;
  };
  attempt: {
    attemptNumber: number;
    startedAt: string;
    submittedAt: string;
    gradedAt?: string;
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
    unansweredQuestions: number;
    feedback?: string;
  };
  questions: ReviewQuestion[];
  nextActions?: {
    canRetake: boolean;
    remainingAttempts?: number;
    canPrint: boolean;
    certificateAvailable: boolean;
  };
}

export class ExamReviewApiService {
  static async getExamReview(instanceId: string): Promise<ExamReviewData> {
    try {
      const response = await httpClient.get(`/exams/attempt/${instanceId}/review`);
      return response.data.data;
    } catch (error) {
      console.error("Failed to fetch exam review:", error);
      throw error;
    }
  }
}
