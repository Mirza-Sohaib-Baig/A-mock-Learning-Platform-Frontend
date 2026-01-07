import { useQuery } from "@tanstack/react-query";
import {
  LearnerExamSubmissionsApiService,
  LearnerExamSubmissionsQueryParams,
  LearnerExamSubmissionDetail,
  LearnerExamSubmissionsListResponse,
} from "@/services/learner-exam-submissions-api";
import { ApiResponse } from "@/services/exams-api";

export function useLearnerExamSubmissions(
  params: LearnerExamSubmissionsQueryParams = {},
  enabled: boolean = true
) {
  return useQuery<ApiResponse<LearnerExamSubmissionsListResponse>, Error>({
    queryKey: ["learner-exam-submissions", params],
    queryFn: () => LearnerExamSubmissionsApiService.getMySubmissions(params),
    enabled,
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}

export function useLearnerExamSubmissionDetail(
  instanceId: string | undefined,
  enabled: boolean = true
) {
  return useQuery<ApiResponse<LearnerExamSubmissionDetail>, Error>({
    queryKey: ["learner-exam-submission-detail", instanceId],
    queryFn: () => {
      if (!instanceId) {
        throw new Error("Instance ID is required");
      }
      return LearnerExamSubmissionsApiService.getMySubmissionDetail(instanceId);
    },
    enabled: enabled && !!instanceId,
    staleTime: 30 * 1000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}

