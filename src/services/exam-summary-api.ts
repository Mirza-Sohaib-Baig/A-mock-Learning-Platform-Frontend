import { httpClient } from "@/config/http-client";
import { ExamSummary } from "@/types/exam";

export interface ApiResponse<T> {
  data: T;
}

export class ExamSummaryApiService {
  /**
   * Get exam summary details
   * @param examId - The unique identifier of the exam
   * @returns Promise<ExamSummary>
   */
  static async getExamSummary(examId: string): Promise<ExamSummary> {
    try {
      const response = await httpClient.get<ExamSummary | ApiResponse<ExamSummary>>(
        `/exams/${examId}/summary`
      );

      // Handle different response structures
      if (response.data && typeof response.data === 'object' && 'data' in response.data) {
        return (response.data as ApiResponse<ExamSummary>).data;
      }

      return response.data as ExamSummary;
    } catch (error) {
      console.error('Error fetching exam summary:', error);
      throw error;
    }
  }
} 