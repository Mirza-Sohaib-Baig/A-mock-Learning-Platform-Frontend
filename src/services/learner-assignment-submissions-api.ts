import { httpClient } from "@/config/http-client";
import { ApiResponse } from "./exams-api";

export interface LearnerAssignmentSubmission {
  instanceId: string;
  courseName: string;
  courseId: string; // UUID
  assignmentTitle: string;
  submittedAt: string; // ISO timestamp
  grade: string | null; // e.g., "85/100 (85.0%)" or null if not graded
  status: "Graded" | "Pending"; // Capitalized in list response
  attemptNumber: number;
}

export interface LearnerAssignmentSubmissionsListResponse {
  items: LearnerAssignmentSubmission[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LearnerAssignmentSubmissionsQueryParams {
  page?: number; // default: 1
  limit?: number; // default: 10
  courseId?: string; // UUID
  status?: "graded" | "pending"; // lowercase in query
  search?: string; // Search by assignment title or course name
}

export interface LearnerAssignmentSubmissionDetail {
  instanceId: string;
  learner: {
    userId: string;
    fullName: string;
    email: string;
  };
  assignment: {
    assignmentPath: string;
    title: string;
    description: string;
    totalMarks: number;
    dueDate: string | null;
    maxAttempts: number;
  };
  submission: {
    attemptNumber: number;
    submittedAt: string; // ISO timestamp
    gradedAt: string | null; // ISO timestamp or null
    score: number; // Awarded score
    percentage: number; // Percentage score
    passed: boolean;
    status: "graded" | "pending"; // lowercase
    overallFeedback?: string;
  };
  requirements: Array<{
    id: string;
    type: "text" | "file" | "link" | "code";
    title: string;
    description?: string;
    maxMarks: number;
    awardedMarks: number;
    required: boolean;
    userSubmission: {
      type: "text" | "file" | "link" | "code";
      textContent?: string; // For text type
      fileName?: string; // For file type
      fileSize?: string; // For file type (as string)
      downloadUrl?: string; // For file type
      url?: string; // For link type
      description?: string; // For link type
      codeContent?: string; // For code type
    };
    feedback?: string | null; // Feedback directly on requirement
  }>;
  overallFeedback?: string;
  gradedBy?: string;
}

export class LearnerAssignmentSubmissionsApiService {
  /**
   * Get all assignment submissions made by the current learner
   * GET /api/assignments/my-submissions
   */
  static async getMySubmissions(
    params: LearnerAssignmentSubmissionsQueryParams = {}
  ): Promise<ApiResponse<LearnerAssignmentSubmissionsListResponse>> {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.append("page", params.page.toString());
    if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.courseId) queryParams.append("courseId", params.courseId);
    if (params.status) queryParams.append("status", params.status);
    if (params.search) queryParams.append("search", params.search);

    const url = `/assignments/my-submissions${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;

    const response = await httpClient.get(url);
    return response.data;
  }

  /**
   * Get detailed information about a specific assignment submission
   * GET /api/assignments/my-submissions/:instanceId
   */
  static async getMySubmissionDetail(
    instanceId: string
  ): Promise<ApiResponse<LearnerAssignmentSubmissionDetail>> {
    const response = await httpClient.get(`/assignments/my-submissions/${instanceId}`);
    return response.data;
  }
}

