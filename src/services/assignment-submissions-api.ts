import { httpClient } from "@/config/http-client";
import { ApiResponse } from "./exams-api";

export interface AssignmentSubmission {
  instanceId: string;
  learnerName: string;
  learnerId: string;
  courseName: string;
  courseId: string;
  assignmentPath: string;
  assignmentTitle: string;
  submittedAt: string;
  grade: string | null; // e.g., "85/100 (85.0%)"
  status: "Graded" | "Pending";
  totalMarks: number;
}

export interface AssignmentSubmissionsListResponse {
  items: AssignmentSubmission[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface AssignmentSubmissionsQueryParams {
  page?: number;
  limit?: number;
  learnerId?: string;
  courseId?: string;
  status?: "graded" | "pending";
  search?: string; // Search by learner name or course name
}

export interface AssignmentSubmissionDetail {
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
    submittedAt: string;
    gradedAt: string | null;
    score: number | null;
    percentage: number | null;
    status: "graded" | "pending";
    metadata: {
      submissionNotes?: string;
    };
  };
  requirements: Array<{
    id: string;
    type: "file" | "link" | "text";
    title: string;
    description: string;
    maxMarks: number;
    awardedMarks: number | null;
    required: boolean;
    userSubmission: {
      type: "file" | "link" | "text";
      fileName?: string;
      fileSize?: number;
      downloadUrl?: string;
      url?: string;
      description?: string;
      textContent?: string;
    };
    feedback?: string;
  }>;
  overallFeedback?: string;
  gradedBy?: string;
}

export interface RequirementGrade {
  requirementId: string;
  awardedMarks: number;
  feedback?: string;
}

export interface GradeAssignmentSubmissionRequest {
  requirementGrades: RequirementGrade[];
  overallFeedback?: string;
}

export interface GradeAssignmentSubmissionResponse {
  instanceId: string;
  score: number;
  percentage: number;
  status: "graded";
  gradedAt: string;
  overallFeedback?: string;
  requirementGrades: Array<{
    requirementId: string;
    maxMarks: number;
    awardedMarks: number;
    feedback?: string;
  }>;
}

export class AssignmentSubmissionsApiService {
  /**
   * Get all assignment submissions with filtering and pagination
   * GET /api/assignments/submissions
   */
  static async getSubmissions(
    params: AssignmentSubmissionsQueryParams = {}
  ): Promise<ApiResponse<AssignmentSubmissionsListResponse>> {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.learnerId) queryParams.append('learnerId', params.learnerId);
    if (params.courseId) queryParams.append('courseId', params.courseId);
    if (params.status) queryParams.append('status', params.status);
    if (params.search) queryParams.append('search', params.search);

    const url = `/assignments/submissions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    const response = await httpClient.get(url);
    return response.data;
  }

  /**
   * Get detailed view of an assignment submission
   * GET /api/assignments/submissions/:instanceId
   */
  static async getSubmissionDetail(
    instanceId: string
  ): Promise<ApiResponse<AssignmentSubmissionDetail>> {
    const response = await httpClient.get(`/assignments/submissions/${instanceId}`);
    return response.data;
  }

  /**
   * Grade an assignment submission
   * POST /api/assignments/submissions/:instanceId/grade
   */
  static async gradeSubmission(
    instanceId: string,
    request: GradeAssignmentSubmissionRequest
  ): Promise<ApiResponse<GradeAssignmentSubmissionResponse>> {
    const response = await httpClient.post(`/assignments/submissions/${instanceId}/grade`, request);
    return response.data;
  }

  /**
   * Download a file requirement from an assignment submission
   * GET /api/assignments/submissions/:instanceId/requirements/:requirementId/download
   */
  static async downloadRequirementFile(
    instanceId: string,
    requirementId: string
  ): Promise<Blob> {
    const response = await httpClient.get(
      `/assignments/submissions/${instanceId}/requirements/${requirementId}/download`,
      {
        responseType: 'blob',
      }
    );
    return response.data;
  }
}

