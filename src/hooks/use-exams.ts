import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ExamsApiService, ExamsQueryParams, ExamApiResponse } from "@/services/exams-api";
import { toast } from "sonner";

export function useExams(params: ExamsQueryParams = {}) {
  return useQuery({
    queryKey: ["exams", params],
    queryFn: () => ExamsApiService.getExams(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

export function useDeleteExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (examId: string) => ExamsApiService.deleteExam(examId),
    onSuccess: () => {
      toast.success("Exam deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["exams"] });
    },
    onError: (error: any) => {
      console.error("Failed to delete exam:", error);
      toast.error(error?.response?.data?.message || "Failed to delete exam");
    },
  });
}

export function useDuplicateExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (examId: string) => ExamsApiService.duplicateExam(examId),
    onSuccess: () => {
      toast.success("Exam duplicated successfully");
      queryClient.invalidateQueries({ queryKey: ["exams"] });
    },
    onError: (error: any) => {
      console.error("Failed to duplicate exam:", error);
      toast.error(error?.response?.data?.message || "Failed to duplicate exam");
    },
  });
} 