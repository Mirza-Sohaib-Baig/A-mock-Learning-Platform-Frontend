import { checkPostAssessmentStatus, PostAssessmentStatus } from "@/services/post-assessment-api";
import { useQuery } from "@tanstack/react-query";

/**
 * React Query hook for checking post-assessment status
 * @param courseId - The course ID to check
 * @returns Post-assessment status, loading state, and refetch function
 */
export function usePostAssessmentStatus(courseId: string | undefined) {
  return useQuery<PostAssessmentStatus, Error>({
    queryKey: ["post-assessment-status", courseId],
    queryFn: () => checkPostAssessmentStatus(courseId!),
    enabled: !!courseId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 1, // Only retry once on failure
  });
}

