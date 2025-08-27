import { ExamSummaryApiService } from "@/services/exam-summary-api";
import { ExamSummary } from "@/types/exam";
import { useQuery } from "@tanstack/react-query";

export function useExamSummary(examId: string) {
  return useQuery<ExamSummary>({
    queryKey: ["examSummary", examId],
    queryFn: () => ExamSummaryApiService.getExamSummary(examId),
    enabled: !!examId, // Only run the query if examId is provided
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 404 (exam not found) or 403 (forbidden)
      if (error?.response?.status === 404 || error?.response?.status === 403) {
        return false;
      }
      // Retry up to 3 times for other errors
      return failureCount < 3;
    },
  });
} 