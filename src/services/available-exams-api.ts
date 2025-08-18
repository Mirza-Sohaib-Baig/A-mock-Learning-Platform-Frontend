import { httpClient } from "@/config/http-client";

export interface AvailableExam {
  examId: string;
  title: string;
  description: string;
  examType: "proctored" | "practice_assignment" | "practicum";
  examCategory:
    | "quiz"
    | "assignment"
    | "midterm"
    | "final"
    | "practical"
    | "project"
    | "homework";
  duration: number;
  examDate: string;
  maxAttempts: number;
  passingScore: number;
  instructions: string;
}

export interface GetAvailableExamsParams {
  courseId: string;
  search?: string;
}

export class AvailableExamsApiService {
  /**
   * Get available exams for a specific course
   * GET /exams/available/{courseId}?search=optional-search-term
   */
  static async getAvailableExams(
    params: GetAvailableExamsParams
  ): Promise<AvailableExam[]> {
    try {
      const { courseId, search } = params;
      const queryParams = new URLSearchParams();

      if (search) {
        queryParams.append("search", search);
      }

      const url = `/exams/available/${courseId}${
        queryParams.toString() ? `?${queryParams.toString()}` : ""
      }`;

      const response = await httpClient.get(url);

      // Handle different response structures
      let examsData: AvailableExam[] = [];

      if (response.data?.data) {
        examsData = Array.isArray(response.data.data)
          ? response.data.data
          : response.data.data.items || [];
      } else if (Array.isArray(response.data)) {
        examsData = response.data;
      } else {
        examsData = [];
      }

      return examsData;
    } catch (error: any) {
      console.error("Error fetching available exams:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        params,
      });

      // Handle specific error cases
      if (error.response?.status === 401) {
        throw new Error("Authentication required. Please log in again.");
      } else if (error.response?.status === 403) {
        throw new Error(
          "You do not have permission to view exams for this course."
        );
      } else if (error.response?.status === 404) {
        throw new Error("Course not found or no exams available.");
      } else if (error.response?.status >= 500) {
        throw new Error(
          "Server error occurred while fetching exams. Please try again later."
        );
      } else {
        throw new Error("Failed to fetch available exams. Please try again.");
      }
    }
  }

  /**
   * Get a single exam by ID
   * GET /exams/{examId}
   */
  static async getExamById(examId: string): Promise<AvailableExam> {
    try {
      const response = await httpClient.get(`/exams/${examId}`);
      return response.data?.data || response.data;
    } catch (error: any) {
      console.error("Error fetching exam:", error);

      if (error.response?.status === 404) {
        throw new Error("Exam not found.");
      } else {
        throw new Error("Failed to fetch exam details.");
      }
    }
  }
}
