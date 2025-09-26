import { httpClient } from "@/config/http-client";

export interface EligibleStudentRequest {
  examIds: string[];
  page?: number;
  limit?: number;
  search?: string;
}

export interface EligibleExam {
  examId: string;
  examTitle: string;
  examType: string;
  availableTimeslots: number;
  totalTimeslots: number;
}

export interface EnrolledCourse {
  courseId: string;
  courseTitle: string;
  enrollmentStatus: string;
  enrollmentDate: string;
  eligibleExams: EligibleExam[];
}

export interface EligibleStudent {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  enrolledCourses: EnrolledCourse[];
  totalEligibleExams: number;
}

export interface EligibleStudentsSummary {
  totalEligibleStudents: number;
  coursesInvolved: number;
  examsInvolved: number;
  totalPossibleAssignments: number;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface EligibleStudentsResponse {
  eligibleStudents: EligibleStudent[];
  summary: EligibleStudentsSummary;
  pagination: PaginationInfo;
}

export class EligibleStudentsApiService {
  /**
   * Get students eligible for the selected exams
   */
  static async getEligibleStudents(request: EligibleStudentRequest): Promise<EligibleStudentsResponse> {
    try {
      const response = await httpClient.post("/exams/eligible-students", request);
      // Extract data from the wrapped response
      return response.data.data;
    } catch (error: any) {
      console.error("Failed to fetch eligible students:", error);
      throw new Error(
        error.response?.data?.message || 
        "Failed to fetch eligible students. Please try again."
      );
    }
  }
}
