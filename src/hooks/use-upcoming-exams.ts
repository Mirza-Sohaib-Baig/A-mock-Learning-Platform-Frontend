import {
    UpcomingExamBooking,
    UpcomingExamsApiService,
    UpcomingExamsQueryParams,
} from "@/services/upcoming-exams-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export const useUpcomingExams = (params?: UpcomingExamsQueryParams) => {
  return useQuery<UpcomingExamBooking[], Error>({
    queryKey: ["upcoming-exams", params],
    queryFn: () => UpcomingExamsApiService.getUpcomingExams(params),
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

  return useMutation({
    mutationFn: UpcomingExamsApiService.cancelExamBooking,
    onSuccess: (data, variables) => {
      toast.success(data.message || "Exam booking cancelled successfully");
      // Invalidate and refetch upcoming exams
      queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to cancel exam booking");
    },
  });
};
