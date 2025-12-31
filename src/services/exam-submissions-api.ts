import { httpClient } from "@/config/http-client";
import { ApiResponse } from "./exams-api";

export interface ExamSubmission {
  instanceId: string;           // Exam instance ID
  learnerName: string;          // Full name of learner
  learnerId: string;            // Learner user ID
  courseName: string;           // Course title
  courseId: string;             // Course ID
  assessmentType: string;         // "Practicum", "Proctored", etc.
  submittedAt: string;           // Submission timestamp (ISO string)
  grade: string | null;          // Score/percentage or null if not graded
  status: "Graded" | "Pending"; // Submission status
  attemptNumber: number;         // Attempt number (1, 2, 3, etc.)
  examId: string;               // Exam ID
  examTitle: string;            // Exam title
}

export interface ExamSubmissionsListResponse {
  items: ExamSubmission[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ExamSubmissionsQueryParams {
  page?: number;
  limit?: number;
  status?: "Graded" | "Pending";
  examCategory?: string; // "practicum", "proctored", etc.
  search?: string; // Search by learner name or course name
}

export class ExamSubmissionsApiService {
  static async getSubmissions(
    params: ExamSubmissionsQueryParams = {}
  ): Promise<ApiResponse<ExamSubmissionsListResponse>> {
    const queryParams = new URLSearchParams();

    // Add query parameters
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.status) queryParams.append('status', params.status);
    if (params.examCategory) queryParams.append('examCategory', params.examCategory);
    if (params.search) queryParams.append('search', params.search);

    const url = `/exams/submissions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    const response = await httpClient.get(url);
    return response.data;
  }
}

