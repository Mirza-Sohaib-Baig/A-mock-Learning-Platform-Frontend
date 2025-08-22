import {
    ExamBookingApiService,
    ExamBookingRequest,
    ExamBookingResponse,
} from "@/services/exam-booking-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useExamBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<ExamBookingResponse, Error, ExamBookingRequest>({
    mutationFn: ExamBookingApiService.bookExamTimeslot,
    onSuccess: (data) => {
      toast.success("Exam booked successfully!", {
        description: `Your exam has been scheduled for ${
          data.timeslot?.startTime || "the selected time"
        }.`,
      });

      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ["exam-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["exam-timeslots"] });
      queryClient.invalidateQueries({ queryKey: ["learner-courses"] });
      queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
      queryClient.invalidateQueries({ queryKey: ["schedule-dialog-exams"] });
      queryClient.invalidateQueries({ queryKey: ["schedule-dialog-courses"] });
    },
    onError: (error) => {
      console.error("Booking failed:", error);
      toast.error("Booking failed", {
        description: error.message || "Failed to book exam. Please try again.",
      });
    },
  });
};

export const useUserBookings = (params?: {
  courseId?: string;
  status?: string;
}) => {
  return useQuery<ExamBookingResponse[], Error>({
    queryKey: ["exam-bookings", params],
    queryFn: () => ExamBookingApiService.getUserBookings(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 4xx errors (client errors)
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export const useCancelBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, Error, string>({
    mutationFn: ExamBookingApiService.cancelBooking,
    onSuccess: (data) => {
      toast.success("Booking cancelled", {
        description:
          data.message || "Your exam booking has been cancelled successfully.",
      });

      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ["exam-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["exam-timeslots"] });
      queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
      queryClient.invalidateQueries({ queryKey: ["schedule-dialog-exams"] });
      queryClient.invalidateQueries({ queryKey: ["schedule-dialog-courses"] });
    },
    onError: (error) => {
      console.error("Cancellation failed:", error);
      toast.error("Cancellation failed", {
        description:
          error.message || "Failed to cancel booking. Please try again.",
      });
    },
  });
};

export const useRescheduleExam = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      bookingId,
      newTimeslotId,
      rescheduleDetails,
    }: {
      bookingId: string;
      newTimeslotId: string;
      rescheduleDetails?: {
        reason?: string;
        notes?: string;
      };
    }) => {
      return ExamBookingApiService.rescheduleExam(
        bookingId,
        newTimeslotId,
        rescheduleDetails
      );
    },
    onSuccess: (data, variables) => {
      toast.success("Exam rescheduled successfully!", {
        description: "Your exam has been rescheduled to the new time slot.",
      });

      // Invalidate and refetch relevant queries
      queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
      queryClient.invalidateQueries({ queryKey: ["past-exams"] });
      queryClient.invalidateQueries({ queryKey: ["exam-bookings"] });
    },
    onError: (error: any) => {
      console.error("Reschedule exam error:", error);
      
      toast.error("Failed to reschedule exam", {
        description: error.message || "An error occurred while rescheduling your exam.",
      });
    },
  });
};

export const useAvailableTimeslots = (bookingId: string, enabled: boolean = false) => {
  return useQuery({
    queryKey: ["available-timeslots", bookingId],
    queryFn: () => ExamBookingApiService.getAvailableRescheduleTimeslots(bookingId),
    enabled: enabled && !!bookingId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
};
