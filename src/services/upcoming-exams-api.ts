import { httpClient } from "@/config/http-client";

export interface UpcomingExamBooking {
  bookingId: string;
  status: "booked" | "cancelled" | "completed";
  bookingDate: string;
  course: {
    courseId: string;
    title: string;
    imageUrl?: string;
  };
  exam: {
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
    maxAttempts: number;
    instructions: string;
    passingScore: number;
  };
  timeslot: {
    timeslotId: string;
    date: string;
    startTime: string;
    endTime: string;
    status: "available" | "booked" | "full";
  };
  computed: {
    questionCount: number;
    canStart: boolean;
    canCancel: boolean;
    canReschedule: boolean;
    daysUntilExam: number;
    requiresOnlinePresence: boolean;
  };
}

export interface UpcomingExamsQueryParams {
  courseId?: string;
  examTitle?: string;
  courseTitle?: string;
}

export interface UpcomingExamsResponse {
  code: number;
  status: string;
  message: string;
  data: UpcomingExamBooking[];
}

export class UpcomingExamsApiService {
  /**
   * Get upcoming exam bookings for the current user
   * GET /exams/bookings/upcoming
   * Updated: Now only shows exams where time hasn't passed yet
   * New: Supports filtering by courseId, examTitle, and courseTitle
   */
  static async getUpcomingExams(params?: UpcomingExamsQueryParams): Promise<UpcomingExamBooking[]> {
    try {
      const queryParams = new URLSearchParams();
      
      if (params?.courseId) {
        queryParams.append("courseId", params.courseId);
      }
      if (params?.examTitle) {
        queryParams.append("examTitle", params.examTitle);
      }
      if (params?.courseTitle) {
        queryParams.append("courseTitle", params.courseTitle);
      }

      const url = `/exams/bookings/upcoming${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
      const response = await httpClient.get(url);

      // Handle different response structures
      let examsData: UpcomingExamBooking[] = [];

      if (response.data?.data) {
        examsData = Array.isArray(response.data.data) ? response.data.data : [];
      } else if (Array.isArray(response.data)) {
        examsData = response.data;
      } else {
        examsData = [];
      }

      return examsData;
    } catch (error: any) {
      console.error("Error fetching upcoming exams:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });

      // Handle specific error cases
      if (error.response?.status === 401) {
        throw new Error("Authentication required. Please log in again.");
      } else if (error.response?.status === 403) {
        throw new Error("You do not have permission to view exam bookings.");
      } else if (error.response?.status >= 500) {
        throw new Error(
          "Server error occurred while fetching upcoming exams. Please try again later."
        );
      } else {
        throw new Error("Failed to fetch upcoming exams. Please try again.");
      }
    }
  }

  /**
   * Cancel an exam booking
   * DELETE /exams/bookings/{bookingId}
   */
  static async cancelExamBooking(
    bookingId: string
  ): Promise<{ message: string }> {
    try {
      const response = await httpClient.delete(`/exams/bookings/${bookingId}`);
      return (
        response.data?.data ||
        response.data || { message: "Exam booking cancelled successfully" }
      );
    } catch (error: any) {
      console.error("Error cancelling exam booking:", error);

      if (error.response?.status === 404) {
        throw new Error("Booking not found or already cancelled.");
      } else if (error.response?.status === 400) {
        throw new Error(
          "Cannot cancel this booking. It may be too close to the exam time."
        );
      } else {
        throw new Error("Failed to cancel booking. Please try again.");
      }
    }
  }

  /**
   * Start an exam (redirect to exam page)
   * This doesn't require an API call, just navigation
   */
  static getExamStartUrl(examId: string): string {
    return `/exam/${examId}`;
  }
}
