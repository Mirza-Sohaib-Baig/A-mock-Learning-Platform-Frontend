import { httpClient } from "@/config/http-client";

// Types for the exam attempt flow
export interface ExamInstance {
  id: string;
  examId: string;
  bookingId: string;
  userId: string;
  status: "IN_PROGRESS" | "SUBMITTED" | "COMPLETED" | "EXPIRED";
  startTime: string;
  endTime?: string;
  currentQuestionIndex: number;
  timeRemaining: number; // in seconds
  totalQuestions: number;
  answers: Record<string, any>;
  score?: number;
  percentage?: number;
  passed?: boolean;
  submittedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ExamQuestion {
  id: string;
  questionText: string;
  type: "multiple_choice" | "text" | "file_upload" | "code";
  points: number;
  options?: {
    id: string;
    text: string;
  }[];
  correctAnswer?: any;
  userAnswer?: any;
  language?: string; // for code questions
}

export interface ExamSession {
  instanceId: string;
  exam: {
    examId: string;
    title: string;
    description: string;
    duration: number;
    totalQuestions: number;
    passingScore: number;
    instructions: string;
    examCategory?: string;
    courseId?: string;
  };
  currentQuestion: {
    questionId: string;
    questionText: string;
    questionType:
      | "multiple_choice"
      | "true_false"
      | "essay"
      | "short_answer"
      | "numerical"
      | "matching"
      | "fill_in_the_blank"
      | "text"
      | "code"
      | "file_upload";
    options?:
      | {
          id: string;
          text: string;
        }[]
      | {
          left: Array<{ id: string; text: string }>;
          right: Array<{ id: string; text: string }>;
        };
    points: number;
    order: number;
    isRequired: boolean;
    userAnswer: any;
  };
  session: {
    startedAt: string;
    remainingTimeMinutes: number;
    currentQuestionIndex: number;
    totalQuestions: number;
    answeredQuestions: number;
    canGoBack: boolean;
    canGoForward: boolean;
  };
  navigation: {
    hasPrevious: boolean;
    hasNext: boolean;
    canSubmit: boolean;
  };
}

export interface StartExamRequest {
  bookingId: string;
  examId: string;
}

export interface SubmitAnswerRequest {
  questionId: string;
  answer: any;
  questionIndex: number;
  timeSpent: number; // in seconds
}

export interface NavigateRequest {
  direction: "next" | "previous" | "specific";
  questionNumber?: number;
}

export interface SubmitExamRequest {
  confirmed: boolean;
  isForceSubmit?: boolean;
}

export interface ExamResults {
  instanceId: string;
  exam: {
    examId: string;
    title: string;
    examCategory?: string;
  };
  course: {
    courseId: string;
    title: string;
  };
  user: {
    userId: string;
    firstName: string;
    lastName: string;
    username: string;
  };
  result: {
    score: number;
    percentage: number;
    passed: boolean;
    totalQuestions: number;
    correctAnswers: number;
    timeSpent: number;
    submittedAt: string;
    feedback: string;
  };
  nextActions: {
    canRetake: boolean;
    remainingAttempts: number;
    canViewAnswers: boolean;
  };
}

export class ExamAttemptApiService {
  /**
   * Start an exam attempt
   * POST /api/exams/attempt/start
   */
  static async startExam(request: StartExamRequest): Promise<ExamSession> {
    try {
      const response = await httpClient.post("/exams/attempt/start", request);
      return response.data?.data || response.data;
    } catch (error: any) {
      console.error("Error starting exam:", error);

      if (error.response?.status === 400) {
        throw new Error(
          error.response?.data?.message ||
            "Invalid booking or exam cannot be started"
        );
      } else if (error.response?.status === 404) {
        throw new Error("Exam booking not found");
      } else if (error.response?.status === 409) {
        throw new Error("Exam has already been started or completed");
      } else {
        throw new Error("Failed to start exam. Please try again.");
      }
    }
  }

  /**
   * Get attempts summary for current user on an exam
   * GET /api/exams/:examId/attempts/me
   */
  static async getAttemptsSummary(examId: string): Promise<{
    attemptsMade: number;
    maxAttempts: number | null;
    remainingAttempts: number | null;
  }> {
    try {
      const response = await httpClient.get(`/exams/${examId}/attempts/me`);
      return response.data?.data || response.data;
    } catch (error: any) {
      // Gracefully handle not-found or other errors by rethrowing for the caller
      console.error("Error fetching attempts summary:", error);
      throw new Error(
        error?.response?.data?.message || "Failed to fetch attempts summary"
      );
    }
  }

  /**
   * Get current exam session
   * GET /api/exams/attempt/:id/session
   */
  static async getExamSession(instanceId: string): Promise<ExamSession> {
    try {
      const response = await httpClient.get(
        `/exams/attempt/${instanceId}/session`
      );
      const sessionData = response.data?.data || response.data;

      // Ensure we have the instanceId in the response
      if (sessionData && !sessionData.instanceId) {
        sessionData.instanceId = instanceId;
      }

      return sessionData;
    } catch (error: any) {
      console.error("Error getting exam session:", error);
      throw new Error("Failed to load exam session");
    }
  }

  /**
   * Submit answer for current question
   * POST /api/exams/attempt/:id/answer
   */
  static async submitAnswer(
    instanceId: string,
    request: SubmitAnswerRequest
  ): Promise<{ success: boolean }> {
    try {
      const response = await httpClient.post(
        `/exams/attempt/${instanceId}/answer`,
        request
      );
      return response.data?.data || response.data || { success: true };
    } catch (error: any) {
      console.error("Error submitting answer:", error);
      throw new Error("Failed to save answer");
    }
  }

  /**
   * Navigate between questions
   * POST /api/exams/attempt/:id/navigate
   */
  static async navigateQuestion(
    instanceId: string,
    request: NavigateRequest
  ): Promise<ExamSession> {
    try {
      const response = await httpClient.post(
        `/exams/attempt/${instanceId}/navigate`,
        request
      );
      const sessionData = response.data?.data || response.data;

      // Ensure we have the instanceId in the response
      if (sessionData && !sessionData.instanceId) {
        sessionData.instanceId = instanceId;
      }

      return sessionData;
    } catch (error: any) {
      console.error("Error navigating question:", error);
      throw new Error("Failed to navigate to question");
    }
  }

  /**
   * Submit exam
   * POST /api/exams/attempt/:id/submit
   */
  static async submitExam(
    instanceId: string,
    request: SubmitExamRequest
  ): Promise<ExamResults> {
    try {
      const response = await httpClient.post(
        `/exams/attempt/${instanceId}/submit`,
        request
      );
      return response.data?.data || response.data;
    } catch (error: any) {
      console.error("Error submitting exam:", error);

      if (error.response?.status === 400) {
        throw new Error("Exam cannot be submitted at this time");
      } else {
        throw new Error("Failed to submit exam");
      }
    }
  }

  /**
   * Get exam results
   * GET /api/exams/attempt/:id/results
   */
  static async getExamResults(instanceId: string): Promise<ExamResults> {
    try {
      const response = await httpClient.get(
        `/exams/attempt/${instanceId}/results`
      );
      return response.data?.data || response.data;
    } catch (error: any) {
      console.error("Error getting exam results:", error);
      throw new Error("Failed to load exam results");
    }
  }

  /**
   * Check if exam session is still valid
   * GET /api/exams/attempt/:id/session
   */
  static async checkExamStatus(
    instanceId: string
  ): Promise<{ status: string; timeRemaining: number }> {
    try {
      const response = await httpClient.get(
        `/exams/attempt/${instanceId}/session`
      );
      return response.data?.data || response.data;
    } catch (error: any) {
      console.error("Error checking exam status:", error);
      throw new Error("Failed to check exam status");
    }
  }
}
