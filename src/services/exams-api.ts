import { httpClient } from "@/config/http-client";

// API Response Types
export interface ExamApiResponse {
  examId: string;
  title: string;
  description: string;
  examType: "practicum" | "proctored" | "practice_assignment";
  examCategory: "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework" | "pre_assessment" | "post_assessment";
  duration: number; // in minutes
  examScore: number; // total marks
  passingScore: number;
  examDate: string;
  maxAttempts: number;
  status: "draft" | "published" | "scheduled" | "archived";
  instructorId: string;
  courseId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExamsListResponse {
  items: ExamApiResponse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

// Query Parameters Interface
export interface ExamsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  examType?: "practicum" | "proctored" | "practice_assignment";
  examCategory?: "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework" | "pre_assessment" | "post_assessment" | string;
  status?: "draft" | "published" | "scheduled" | "archived";
  courseId?: string;
  instructorId?: string;
  hasValidTimeslots?: boolean;
}

export class ExamsApiService {
  static async getExams(params: ExamsQueryParams = {}): Promise<ApiResponse<ExamsListResponse>> {
    const queryParams = new URLSearchParams();

    // Add query parameters
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.search) queryParams.append('search', params.search);
    if (params.examType) queryParams.append('examType', params.examType);
    if (params.examCategory) queryParams.append('examCategory', params.examCategory);
    if (params.status) queryParams.append('status', params.status);
    if (params.courseId) queryParams.append('courseId', params.courseId);
    if (params.instructorId) queryParams.append('instructorId', params.instructorId);
    if (params.hasValidTimeslots !== undefined) queryParams.append('hasValidTimeslots', params.hasValidTimeslots.toString());

    const url = `/exams${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    const response = await httpClient.get(url);
    return response.data;
  }

  static async deleteExam(examId: string): Promise<ApiResponse<{ message: string }>> {
    const response = await httpClient.delete(`/exams/${examId}`);
    return response.data;
  }

  static async duplicateExam(examId: string): Promise<ApiResponse<ExamApiResponse>> {
    const response = await httpClient.post(`/exams/${examId}/duplicate`);
    return response.data;
  }
} 