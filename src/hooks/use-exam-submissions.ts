import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ExamSubmissionsApiService,
  ExamSubmissionsQueryParams,
  GradeSubmissionRequest,
} from "@/services/exam-submissions-api";
import { toast } from "sonner";

export function useExamSubmissions(params: ExamSubmissionsQueryParams = {}, enabled: boolean = true) {
  return useQuery({
    queryKey: ["exam-submissions", params],
    queryFn: () => ExamSubmissionsApiService.getSubmissions(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled,
  });
}

/**
 * Hook to fetch detailed information about a practicum submission
 */
export function usePracticumSubmissionDetail(instanceId: string | undefined, enabled: boolean = true) {
  return useQuery({
    queryKey: ["practicum-submission-detail", instanceId],
    queryFn: () => ExamSubmissionsApiService.getPracticumSubmissionDetail(instanceId!),
    enabled: enabled && !!instanceId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to grade a submission
 */
export function useGradeSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ instanceId, request }: { instanceId: string; request: GradeSubmissionRequest }) =>
      ExamSubmissionsApiService.gradeSubmission(instanceId, request),
    onSuccess: (data, variables) => {
      toast.success("Submission graded successfully");
      // Invalidate submission detail query to refetch updated data
      queryClient.invalidateQueries({ queryKey: ["practicum-submission-detail", variables.instanceId] });
      // Also invalidate submissions list
      queryClient.invalidateQueries({ queryKey: ["exam-submissions"] });
    },
    onError: (error: any) => {
      console.error("Failed to grade submission:", error);
      const errorMessage = error?.response?.data?.message || "Failed to grade submission. Please try again.";
      toast.error(errorMessage);
    },
  });
}

