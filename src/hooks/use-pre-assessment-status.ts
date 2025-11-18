import { checkPreAssessmentStatus, PreAssessmentStatus } from "@/services/pre-assessment-api";
import { useQuery } from "@tanstack/react-query";

/**
 * React Query hook for checking pre-assessment status
 * @param courseId - The course ID to check
 * @returns Pre-assessment status, loading state, and refetch function
 */
export function usePreAssessmentStatus(courseId: string | undefined) {
  return useQuery<PreAssessmentStatus, Error>({
    queryKey: ["pre-assessment-status", courseId],
    queryFn: () => checkPreAssessmentStatus(courseId!),
    enabled: !!courseId,
    staleTime: 2 * 60 * 1000, // 2 minutes
    retry: 1, // Only retry once on failure
  });
}

