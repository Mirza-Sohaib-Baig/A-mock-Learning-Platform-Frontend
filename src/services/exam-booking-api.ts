import { httpClient } from "@/config/http-client";

export interface ExamBookingRequest {
  courseId: string;
  timeslotId: string;
  examId?: string; // Optional if specific exam ID is required
}

export interface ExamBookingResponse {
  id: string;
  userId: string;
  courseId: string;
  timeslotId: string;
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
  };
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
      if (response.data?.data) {
        return response.data.data;
      } else if (response.data) {
        return response.data;
      } else {
        throw new Error("Invalid response format from booking API");
      }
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
}
