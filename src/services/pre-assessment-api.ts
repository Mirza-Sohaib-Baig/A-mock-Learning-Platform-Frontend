import { httpClient } from "@/config/http-client";

export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

export interface PreAssessmentStatus {
  hasPreAssessment: boolean;
  isCompleted: boolean;
  examId?: string;
}

/**
 * Check pre-assessment status for a course
 * @param courseId - The course ID to check
 * @returns Pre-assessment status including whether it exists, is completed, and the exam ID
 */
export async function checkPreAssessmentStatus(
  courseId: string
): Promise<PreAssessmentStatus> {
  try {
    const response = await httpClient.get(
      `/exams/courses/${courseId}/pre-assessment/status`,
      {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`,
        },
      }
    );
    
    // Handle both direct response and wrapped response
    if (response.data?.data) {
      return response.data.data;
    }
    return response.data;
  } catch (error: any) {
    // If endpoint doesn't exist or returns 404, assume no pre-assessment
    if (error.response?.status === 404) {
      return {
        hasPreAssessment: false,
        isCompleted: true,
      };
    }
    throw error;
  }
}

