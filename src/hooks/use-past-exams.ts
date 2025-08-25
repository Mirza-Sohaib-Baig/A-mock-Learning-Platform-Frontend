import { PastExamsApiService, PastExamsQueryParams } from "@/services/past-exams-api";
import { useQuery } from "@tanstack/react-query";

export const usePastExams = (params?: PastExamsQueryParams) => {
  return useQuery({
    queryKey: ["past-exams", params],
    queryFn: () => PastExamsApiService.getPastExams(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
};
