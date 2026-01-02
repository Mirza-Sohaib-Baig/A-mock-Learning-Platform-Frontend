import { useQuery } from "@tanstack/react-query";
import {
  LearnerAssignmentSubmissionsApiService,
  LearnerAssignmentSubmissionsQueryParams,
  LearnerAssignmentSubmissionDetail,
  LearnerAssignmentSubmissionsListResponse,
} from "@/services/learner-assignment-submissions-api";
import { ApiResponse } from "@/services/exams-api";

export function useLearnerAssignmentSubmissions(
  params: LearnerAssignmentSubmissionsQueryParams = {},
  enabled: boolean = true
) {
  return useQuery<ApiResponse<LearnerAssignmentSubmissionsListResponse>, Error>({
    queryKey: ["learner-assignment-submissions", params],
    queryFn: () => LearnerAssignmentSubmissionsApiService.getMySubmissions(params),
    enabled,
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}

export function useLearnerAssignmentSubmissionDetail(
  instanceId: string | undefined,
  enabled: boolean = true
) {
  return useQuery<ApiResponse<LearnerAssignmentSubmissionDetail>, Error>({
    queryKey: ["learner-assignment-submission-detail", instanceId],
    queryFn: () => {
      if (!instanceId) {
        throw new Error("Instance ID is required");
      }
      return LearnerAssignmentSubmissionsApiService.getMySubmissionDetail(instanceId);
    },
    enabled: enabled && !!instanceId,
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}

