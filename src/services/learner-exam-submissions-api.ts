import { httpClient } from "@/config/http-client";
import { ApiResponse } from "./exams-api";

export interface LearnerExamSubmission {
  instanceId: string;
  courseName: string;
  courseId: string; // UUID
  assessmentType: string; // e.g., "Practicum", "Proctored"
  submittedAt: string; // ISO timestamp
  grade: string | null; // e.g., "85" or null if not graded
  status: "Graded" | "Pending"; // Capitalized in list response
  attemptNumber: number;
  examId: string;
  examTitle: string;
}

export interface LearnerExamSubmissionsListResponse {
  items: LearnerExamSubmission[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LearnerExamSubmissionsQueryParams {
  page?: number; // default: 1
  limit?: number; // default: 10
  courseId?: string; // UUID
  examCategory?: string; // e.g., "practicum", "proctored"
  status?: "graded" | "pending"; // lowercase in query
}

export interface LearnerExamSubmissionDetail {
  instanceId: string;
  learner: {
    userId: string;
    fullName: string;
    email: string;
  };
  exam: {
    examId: string;
    title: string;
    duration: number; // Duration in minutes
    passingScore: number; // Passing score percentage
    maxAttempts: number; // Maximum attempts (-1 for unlimited)
    examScore: number; // Total exam score (max marks)
  };
  submission: {
    attemptNumber: number;
    submittedAt: string; // ISO timestamp
    gradedAt: string | null; // ISO timestamp or null
    score: number; // Awarded score
    percentage: number; // Percentage score
    passed: boolean;
    status: "graded"; // lowercase in detail response
    answers: Record<string, string>; // Question ID to answer mapping
    grading: Record<string, {
      awardedMarks: number;
      maxMarks: number;
      feedback?: string;
    }>;
    feedback?: string; // Overall feedback
  };
  questions: Array<{
    id: string;
    content: string;
    maxMarks: number;
    awardedMarks: number;
    order: number;
    required: boolean;
    userAnswer: string;
    grading: {
      awardedMarks: number;
      maxMarks: number;
      feedback?: string;
    };
  }>;
  rubric: {
    criteria: Record<string, {
      maxPoints: number;
      description: string;
    }>;
    totalPoints: number;
  };
  summary: {
    duration: number;
    questionsCount: number;
    maxMarks: number;
    passingScore: number;
    maxAttempts: string; // String representation
  };
}

export class LearnerExamSubmissionsApiService {
  /**
   * Get all exam/assessment submissions made by the current learner
   * GET /api/exams/my-submissions
   */
  static async getMySubmissions(
    params: LearnerExamSubmissionsQueryParams = {}
  ): Promise<ApiResponse<LearnerExamSubmissionsListResponse>> {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.append("page", params.page.toString());
    if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.courseId) queryParams.append("courseId", params.courseId);
    if (params.examCategory) queryParams.append("examCategory", params.examCategory);
    if (params.status) queryParams.append("status", params.status);

    const url = `/exams/my-submissions${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;

    const response = await httpClient.get(url);
    return response.data;
  }

  /**
   * Get detailed information about a specific practicum exam submission
   * GET /api/exams/my-submissions/:instanceId
   * Note: This endpoint is currently only available for practicum exam submissions
   */
  static async getMySubmissionDetail(
    instanceId: string
  ): Promise<ApiResponse<LearnerExamSubmissionDetail>> {
    const response = await httpClient.get(`/exams/my-submissions/${instanceId}`);
    return response.data;
  }
}

