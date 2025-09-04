import { ExamReviewApiService, ExamReviewData } from "@/services/exam-review-api";
import { useQuery } from "@tanstack/react-query";

export const useExamReview = (instanceId: string | null) => {
  return useQuery<ExamReviewData, Error>({
    queryKey: ["exam-review", instanceId],
    queryFn: () => {
      if (!instanceId) {
        throw new Error("No instance ID provided");
      }
      return ExamReviewApiService.getExamReview(instanceId);
    },
    enabled: !!instanceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: 1,
  });
};
