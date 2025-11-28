import { useQuery } from "@tanstack/react-query";
import { ExamAttemptApiService } from "@/services/exam-attempt-api";

export interface ExamAttemptsSummary {
  attemptsMade: number;
  maxAttempts: number | null;
  remainingAttempts: number | null;
}

export const useExamAttemptsSummary = (examId?: string | null) => {
  return useQuery<ExamAttemptsSummary, Error>({
    queryKey: ["exam-attempts-summary", examId],
    queryFn: () => {
      if (!examId) throw new Error("Missing examId");
      return ExamAttemptApiService.getAttemptsSummary(examId);
    },
    enabled: !!examId,
    staleTime: 60 * 1000, // 1 minute
    retry: false,
  });
};

export default useExamAttemptsSummary;
