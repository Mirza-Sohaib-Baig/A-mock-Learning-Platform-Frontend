import { httpClient } from "@/config/http-client";

export interface ExamBookingRequest {
  courseId: string;
  timeslotId?: string | null; // Required for regular exams, optional/null for pre-assessments
  examId?: string; // Optional if specific exam ID is required
}

export interface ExamBookingResponse {
  id: string;
  userId: string;
  courseId: string;
  timeslotId: string | null; // Can be null for pre-assessments
  examId?: string;
  status: "confirmed" | "pending" | "cancelled";
  createdAt: string;
  updatedAt: string;
  exam?: {
    id: string;
    title: string;
    type: string;
    duration: number;
  };
  timeslot?: {
    id: string;
    startTime: string;
    endTime: string;
    capacity: number;
    remainingCapacity: number;
  } | null; // Can be null for pre-assessments
  course?: {
    id: string;
    name: string;
    instructor: string;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export class ExamBookingApiService {
  /**
   * Book an exam timeslot
   * POST /exams/bookings
   */
  static async bookExamTimeslot(
    bookingData: ExamBookingRequest
  ): Promise<ExamBookingResponse> {
    try {
      const response = await httpClient.post("/exams/bookings", bookingData);

      // Handle different response structures
      console.log("Raw booking response:", response.data);
      
      let bookingResponse: ExamBookingResponse;
      if (response.data?.data) {
        bookingResponse = response.data.data;
      } else if (response.data) {
        bookingResponse = response.data;
      } else {
        throw new Error("Invalid response format from booking API");
      }
      
      console.log("Parsed booking data:", bookingResponse);
      console.log("Booking ID:", bookingResponse.id || bookingResponse.bookingId || "NOT FOUND");
      
      return bookingResponse;
    } catch (error: any) {
      console.error("Error booking exam timeslot:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        bookingData,
      });

      // Handle specific error cases
      if (error.response?.status === 400) {
        const errorMessage =
          error.response?.data?.message || "Invalid booking request";
        throw new Error(errorMessage);
      } else if (error.response?.status === 401) {
        throw new Error("Authentication required. Please log in again.");
      } else if (error.response?.status === 403) {
        throw new Error(
          "You are not enrolled in this course or do not have permission to book this exam."
        );
      } else if (error.response?.status === 409) {
        throw new Error(
          "This timeslot is no longer available or you already have a booking for this exam."
        );
      } else if (error.response?.status === 422) {
        const errorMessage =
          error.response?.data?.message || "Validation failed";
        throw new Error(errorMessage);
      } else if (error.response?.status >= 500) {
        throw new Error(
          "Server error occurred while booking the exam. Please try again later."
        );
      } else {
        throw new Error("Failed to book exam timeslot. Please try again.");
      }
    }
  }

  /**
   * Get user's exam bookings
   * GET /exams/bookings
   */
  static async getUserBookings(params?: {
    courseId?: string;
    status?: string;
  }): Promise<ExamBookingResponse[]> {
    try {
      const queryParams = new URLSearchParams();

      if (params?.courseId) {
        queryParams.append("courseId", params.courseId);
      }
      if (params?.status) {
        queryParams.append("status", params.status);
      }

      const url = `/exams/bookings${
        queryParams.toString() ? `?${queryParams.toString()}` : ""
      }`;
      const response = await httpClient.get(url);

      let bookingsData: ExamBookingResponse[] = [];

      if (response.data?.data) {
        bookingsData = Array.isArray(response.data.data)
          ? response.data.data
          : response.data.data.items || [];
      } else if (Array.isArray(response.data)) {
        bookingsData = response.data;
      } else {
        bookingsData = [];
      }

      return bookingsData;
    } catch (error: any) {
      console.error("Error fetching user bookings:", error);
      throw error;
    }
  }

  /**
   * Cancel an exam booking
   * DELETE /exams/bookings/:id
   */
  static async cancelBooking(bookingId: string): Promise<{ message: string }> {
    try {
      const response = await httpClient.delete(`/exams/bookings/${bookingId}`);
      return (
        response.data?.data ||
        response.data || { message: "Booking cancelled successfully" }
      );
    } catch (error: any) {
      console.error("Error cancelling booking:", error);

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
   * Reschedule an existing exam booking
   * PATCH /exams/bookings/:bookingId/reschedule
   * Purpose: Allow users to change their exam timeslot
   * Rules: Only if more than 24 hours before exam, new timeslot must be available
   */
  static async rescheduleExam(
    bookingId: string,
    newTimeslotId: string,
    rescheduleDetails?: {
      reason?: string;
      notes?: string;
    }
  ): Promise<any> {
    try {
      const response = await httpClient.patch(
        `/exams/bookings/${bookingId}/reschedule`,
        {
          newTimeslotId,
          rescheduleDetails: rescheduleDetails || {},
        }
      );

      return response.data;
    } catch (error: any) {
      console.error("Error rescheduling exam:", {
        bookingId,
        newTimeslotId,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });

      // Handle specific error cases
      if (error.response?.status === 400) {
        throw new Error(
          error.response.data?.message || "Invalid reschedule request"
        );
      } else if (error.response?.status === 403) {
        throw new Error(
          error.response.data?.message || "Cannot reschedule this exam (less than 24 hours before)"
        );
      } else if (error.response?.status === 409) {
        throw new Error(
          error.response.data?.message || "Timeslot conflict or unavailable"
        );
      } else if (error.response?.status >= 500) {
        throw new Error(
          "Server error occurred while rescheduling. Please try again later."
        );
      } else {
        throw new Error("Failed to reschedule exam. Please try again.");
      }
    }
  }

  /**
   * Get available timeslots for rescheduling an exam
   * GET /exams/bookings/:bookingId/available-timeslots
   * Purpose: Get timeslots available for rescheduling a specific exam booking
   */
  static async getAvailableRescheduleTimeslots(bookingId: string): Promise<{
    currentTimeslot: {
      timeslotId: string;
      date: string;
      startTime: string;
      endTime: string;
    };
    availableTimeslots: Array<{
      timeslotId: string;
      date: string;
      startTime: string;
      endTime: string;
      maxCapacity: number;
      currentBookings: number;
      availableSpots: number;
    }>;
  }> {
    try {
      const response = await httpClient.get(
        `/exams/bookings/${bookingId}/available-timeslots`
      );

      // Handle the response structure: { code, status, message, data: { currentTimeslot, availableTimeslots } }
      if (response.data?.data) {
        return response.data.data;
      }
      
      // Fallback to direct response if structure is different
      return response.data;
    } catch (error: any) {
      console.error("Error fetching available reschedule timeslots:", {
        bookingId,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });

      // Handle specific error cases
      if (error.response?.status === 400) {
        throw new Error(
          error.response.data?.message || "Invalid booking ID"
        );
      } else if (error.response?.status === 403) {
        throw new Error(
          error.response.data?.message || "Cannot reschedule this exam (less than 24 hours before)"
        );
      } else if (error.response?.status === 404) {
        throw new Error(
          error.response.data?.message || "Exam booking not found"
        );
      } else if (error.response?.status >= 500) {
        throw new Error(
          "Server error occurred while fetching available timeslots. Please try again later."
        );
      } else {
        throw new Error("Failed to fetch available timeslots. Please try again.");
      }
    }
  }
}
