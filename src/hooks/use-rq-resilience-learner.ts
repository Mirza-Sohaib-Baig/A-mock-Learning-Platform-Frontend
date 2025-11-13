import { rqResilienceApi } from "@/services/rq-resilience-api";
import { RQResilienceAssessment } from "@/types/rq-resilience";
import { useQuery } from "@tanstack/react-query";

// Query keys for learner RQ Resilience
export const RQ_RESILIENCE_LEARNER_KEYS = {
  all: ["rq-resilience-learner"] as const,
  assessments: () => [...RQ_RESILIENCE_LEARNER_KEYS.all, "assessments"] as const,
  assessment: (id: string) =>
    [...RQ_RESILIENCE_LEARNER_KEYS.all, "assessment", id] as const,
  overview: (id: string) =>
    [...RQ_RESILIENCE_LEARNER_KEYS.all, "overview", id] as const,
  responseQuestions: (responseId: string) =>
    [...RQ_RESILIENCE_LEARNER_KEYS.all, "response-questions", responseId] as const,
  responseResults: (responseId: string) =>
    [...RQ_RESILIENCE_LEARNER_KEYS.all, "response-results", responseId] as const,
};

// Hook to fetch available assessments for learner
export function useLearnerAssessments() {
  return useQuery({
    queryKey: RQ_RESILIENCE_LEARNER_KEYS.assessments(),
    queryFn: () => rqResilienceApi.learner.getAvailableAssessments(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook to fetch assessment overview for learner
export function useLearnerAssessmentOverview(assessmentId: string | undefined) {
  return useQuery({
    queryKey: RQ_RESILIENCE_LEARNER_KEYS.overview(assessmentId || ""),
    queryFn: () => rqResilienceApi.learner.getAssessmentOverview(assessmentId!),
    enabled: !!assessmentId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook to fetch response questions with progress
export function useResponseQuestions(responseId: string | undefined) {
  return useQuery({
    queryKey: RQ_RESILIENCE_LEARNER_KEYS.responseQuestions(responseId || ""),
    queryFn: () => rqResilienceApi.learner.getResponseQuestions(responseId!),
    enabled: !!responseId,
    staleTime: 0, // Always fetch fresh for progress
  });
}

// Hook to fetch response results
export function useResponseResults(responseId: string | undefined) {
  return useQuery({
    queryKey: RQ_RESILIENCE_LEARNER_KEYS.responseResults(responseId || ""),
    queryFn: () => rqResilienceApi.learner.getResponseResults(responseId!),
    enabled: !!responseId,
    staleTime: 5 * 60 * 1000,
  });
}

