import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  AssignmentSubmissionsApiService,
  AssignmentSubmissionsQueryParams,
  GradeAssignmentSubmissionRequest,
} from "@/services/assignment-submissions-api";
import { toast } from "sonner";

export function useAssignmentSubmissions(params: AssignmentSubmissionsQueryParams = {}, enabled: boolean = true) {
  return useQuery({
    queryKey: ["assignment-submissions", params],
    queryFn: () => AssignmentSubmissionsApiService.getSubmissions(params),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
    enabled,
  });
}

/**
 * Hook to fetch detailed information about an assignment submission
 */
export function useAssignmentSubmissionDetail(instanceId: string | undefined, enabled: boolean = true) {
  return useQuery({
    queryKey: ["assignment-submission-detail", instanceId],
    queryFn: () => AssignmentSubmissionsApiService.getSubmissionDetail(instanceId!),
    enabled: enabled && !!instanceId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to grade an assignment submission
 */
export function useGradeAssignmentSubmission() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ instanceId, request }: { instanceId: string; request: GradeAssignmentSubmissionRequest }) =>
      AssignmentSubmissionsApiService.gradeSubmission(instanceId, request),
    onSuccess: (data, variables) => {
      toast.success("Assignment graded successfully");
      // Invalidate submission detail query to refetch updated data
      queryClient.invalidateQueries({ queryKey: ["assignment-submission-detail", variables.instanceId] });
      // Also invalidate submissions list
      queryClient.invalidateQueries({ queryKey: ["assignment-submissions"] });
    },
    onError: (error: any) => {
      console.error("Failed to grade assignment submission:", error);
      const errorMessage = error?.response?.data?.message || "Failed to grade assignment. Please try again.";
      toast.error(errorMessage);
    },
  });
}

