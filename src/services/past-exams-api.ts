import { httpClient } from "@/config/http-client";

export interface PastExamBooking {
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
    canRetake: boolean;
    canViewResults: boolean;
    canBookAgain: boolean;
    daysSinceExam: number;
    requiresOnlinePresence: boolean;
  };
}

export interface PastExamsQueryParams {
  courseId?: string;
  examTitle?: string;
  courseTitle?: string;
  status?: string; // comma-separated: completed,cancelled,no_show
}

export interface PastExamsResponse {
  code: number;
  status: string;
  message: string;
  data: PastExamBooking[];
}

export class PastExamsApiService {
  /**
   * Get past exam bookings for the current user
   * GET /exams/bookings/past
   * Purpose: Get past/completed exams
   * New: Supports filtering by courseId, examTitle, courseTitle, and status
   */
  static async getPastExams(params?: PastExamsQueryParams): Promise<PastExamBooking[]> {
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
      if (params?.status) {
        queryParams.append("status", params.status);
      }

      const url = `/exams/bookings/past${queryParams.toString() ? `?${queryParams.toString()}` : ""}`;
      const response = await httpClient.get(url);

      // Handle different response structures
      let examsData: PastExamBooking[] = [];

      if (response.data?.data) {
        examsData = Array.isArray(response.data.data) ? response.data.data : [];
      } else if (Array.isArray(response.data)) {
        examsData = response.data;
      } else {
        examsData = [];
      }

      return examsData;
    } catch (error: any) {
      console.error("Error fetching past exams:", {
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
          "Server error occurred while fetching past exams. Please try again later."
        );
      } else {
        throw new Error("Failed to fetch past exams. Please try again.");
      }
    }
  }

  /**
   * Retake an exam (book a new timeslot for the same exam)
   * This would typically redirect to the booking flow
   */
  static getRetakeExamUrl(examId: string): string {
    return `/exam/${examId}/retake`;
  }

  /**
   * View exam results
   * This would typically redirect to the results page
   */
  static getExamResultsUrl(examId: string): string {
    return `/exam/${examId}/results`;
  }
}
