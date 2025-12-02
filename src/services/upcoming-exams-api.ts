import { httpClient } from "@/config/http-client";
import { parseBackendDate } from "@/lib/timezone-utils";
import { parseTimeString } from "@/lib/timeslot-utils";

export interface UpcomingExamBooking {
  bookingId: string;
  status: "booked" | "cancelled" | "completed" | "no_show";
  bookingDate: string;
  // Top-level computed fields (provided by backend)
  questionCount: number;
  canStart: boolean;
  canCancel: boolean;
  canReschedule: boolean;
  daysUntilExam: number;
  requiresOnlinePresence: boolean;
  course: {
    courseId: string;
    title: string;
    imageUrl?: string;
  };
  exam: {
    examId: string;
    title: string;
    description?: string;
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
    instructions?: string;
    passingScore: number;
  };
  timeslot: {
    timeslotId: string;
    date: string;
    startTime: string;
    endTime: string;
    status: "available" | "booked" | "full";
  } | null; // null for pre-assessments without timeslots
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
      // Note: Using /my endpoint with client-side filtering because /upcoming endpoint
      // has a backend bug where it returns empty even for future bookings
      const response = await httpClient.get("/exams/bookings/my");
      
      let allBookings: any[] = [];
      if (response.data?.data && Array.isArray(response.data.data)) {
        allBookings = response.data.data;
      } else if (Array.isArray(response.data)) {
        allBookings = response.data;
      }

      // Filter for upcoming exams client-side
      const now = Date.now();
      let examsData = allBookings.filter((booking: any) => {
        // For pre-assessments without timeslots, include them (they're already sorted last by backend)
        if (!booking.timeslot) {
          return true; // Include pre-assessments
        }
        
        // For regular exams with timeslots, only include if in the future
        if (!booking.timeslot.date || !booking.timeslot.startTime) {
          return false;
        }
        
        // Construct the exam start Date by applying the timeslot time to the
        // provided date. Use parseTimeString with the backend-provided date as
        // the base to avoid malformed concatenation when `date` already
        // contains a full ISO timestamp.
        const baseDate = new Date(booking.timeslot.date);
        const examStartDate = parseTimeString(booking.timeslot.startTime, baseDate);
        
        if (!examStartDate || isNaN(examStartDate.getTime())) {
          return false; // Skip invalid dates
        }
        
        const examStartTime = examStartDate.getTime();
        
        // Only include if exam is in the future
        return examStartTime >= now;
      }) as UpcomingExamBooking[];

      // Apply additional filters if provided
      if (params?.courseId) {
        examsData = examsData.filter((exam: any) => exam.course?.courseId === params.courseId);
      }
      if (params?.examTitle) {
        const searchTerm = params.examTitle.toLowerCase();
        examsData = examsData.filter((exam: any) => 
          exam.exam?.title?.toLowerCase().includes(searchTerm)
        );
      }
      if (params?.courseTitle) {
        const searchTerm = params.courseTitle.toLowerCase();
        examsData = examsData.filter((exam: any) => 
          exam.course?.title?.toLowerCase().includes(searchTerm) ||
          exam.course?.name?.toLowerCase().includes(searchTerm)
        );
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
