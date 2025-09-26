import { httpClient } from "@/config/http-client";

export interface ExamAssignment {
  examId: string;
  timeslotId?: string;
  notes?: string;
}

export interface BulkAssignRequest {
  studentIds: string[];
  exams: ExamAssignment[];
}

export interface SuccessfulAssignment {
  studentId: string;
  examId: string;
  timeslotId?: string;
  bookingId: string;
}

export interface FailedAssignment {
  studentId: string;
  examId: string;
  error: string;
}

export interface BulkAssignResponse {
  totalAssignments: number;
  successfulAssignments: number;
  failedAssignments: number;
  successful: SuccessfulAssignment[];
  failed: FailedAssignment[];
}

export class ExamAssignmentApiService {
  /**
   * Bulk assign multiple exams to multiple students
   */
  static async bulkAssignExams(request: BulkAssignRequest): Promise<BulkAssignResponse> {
    try {
      const response = await httpClient.post("/exams/bulk-assign", request);
      // Extract data from the wrapped response
      return response.data.data;
    } catch (error: any) {
      console.error("Failed to bulk assign exams:", error);
      throw new Error(
        error.response?.data?.message || 
        "Failed to assign exams. Please try again."
      );
    }
  }
}
