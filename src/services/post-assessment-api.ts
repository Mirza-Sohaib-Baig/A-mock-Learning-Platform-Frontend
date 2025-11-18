import { httpClient } from "@/config/http-client";

export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

export interface PostAssessmentStatus {
  hasPostAssessment: boolean;
  isCompleted: boolean;
  examId?: string;
}

/**
 * Check post-assessment status for a course
 * @param courseId - The course ID to check
 * @returns Post-assessment status including whether it exists, is completed, and the exam ID
 */
export async function checkPostAssessmentStatus(
  courseId: string
): Promise<PostAssessmentStatus> {
  try {
    const response = await httpClient.get(
      `/exams/courses/${courseId}/post-assessment/status`,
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
    // If endpoint doesn't exist or returns 404, assume no post-assessment
    if (error.response?.status === 404) {
      return {
        hasPostAssessment: false,
        isCompleted: true, // If no post-assessment, consider it "completed"
      };
    }
    throw error;
  }
}

