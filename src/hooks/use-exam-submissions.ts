import { useQuery } from "@tanstack/react-query";
import {
  ExamSubmissionsApiService,
  ExamSubmissionsQueryParams,
} from "@/services/exam-submissions-api";

export function useExamSubmissions(params: ExamSubmissionsQueryParams = {}, enabled: boolean = true) {
  return useQuery({
    queryKey: ["exam-submissions", params],
    queryFn: () => ExamSubmissionsApiService.getSubmissions(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled,
  });
}

