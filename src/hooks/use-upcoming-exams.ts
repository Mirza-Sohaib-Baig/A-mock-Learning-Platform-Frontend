import {
  UpcomingExamBooking,
  UpcomingExamsApiService,
} from "@/services/upcoming-exams-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useUpcomingExams = () => {
  return useQuery<UpcomingExamBooking[], Error>({
    queryKey: ["upcoming-exams"],
    queryFn: UpcomingExamsApiService.getUpcomingExams,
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

export const useCancelExamBooking = () => {
  const queryClient = useQueryClient();

  return useMutation<{ message: string }, Error, string>({
    mutationFn: UpcomingExamsApiService.cancelExamBooking,
    onSuccess: (data) => {
      toast.success("Exam cancelled", {
        description:
          data.message || "Your exam booking has been cancelled successfully.",
      });

      // Invalidate and refetch related queries
      queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
      queryClient.invalidateQueries({ queryKey: ["exam-bookings"] });
      queryClient.invalidateQueries({ queryKey: ["exam-timeslots"] });
    },
    onError: (error) => {
      console.error("Exam cancellation failed:", error);
      toast.error("Cancellation failed", {
        description:
          error.message || "Failed to cancel exam booking. Please try again.",
      });
    },
  });
};
