import {
  AvailableExam,
  AvailableExamsApiService,
  GetAvailableExamsParams,
} from "@/services/available-exams-api";
import { useQuery } from "@tanstack/react-query";

export const useAvailableExams = (params: GetAvailableExamsParams) => {
  return useQuery<AvailableExam[], Error>({
    queryKey: ["available-exams", params.courseId, params.search],
    queryFn: () => AvailableExamsApiService.getAvailableExams(params),
    enabled: !!params.courseId, // Only run when courseId is available
    staleTime: 3 * 60 * 1000, // 3 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 4xx errors (client errors)
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

export const useExamById = (examId: string) => {
  return useQuery<AvailableExam, Error>({
    queryKey: ["exam", examId],
    queryFn: () => AvailableExamsApiService.getExamById(examId),
    enabled: !!examId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 4xx errors (client errors)
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false;
      }
      return failureCount < 3;
    },
  });
};
