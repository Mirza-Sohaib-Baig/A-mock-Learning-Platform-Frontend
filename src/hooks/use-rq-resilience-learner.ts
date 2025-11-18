import { rqResilienceApi } from "@/services/rq-resilience-api";
import { RQAssessmentResponse, RQResilienceAssessment } from "@/types/rq-resilience";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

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

// Hook to fetch response scores
export function useResponseScores(responseId: string | undefined) {
  return useQuery({
    queryKey: [...RQ_RESILIENCE_LEARNER_KEYS.all, "responses", responseId || "", "scores"],
    queryFn: () => rqResilienceApi.learner.getResponseScores(responseId!),
    enabled: !!responseId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook to fetch questions with answers for report
export function useQuestionsWithAnswers(responseId: string | undefined) {
  return useQuery({
    queryKey: [...RQ_RESILIENCE_LEARNER_KEYS.all, "responses", responseId || "", "questions-with-answers"],
    queryFn: () => rqResilienceApi.learner.getQuestionsWithAnswers(responseId!),
    enabled: !!responseId,
    staleTime: 5 * 60 * 1000,
  });
}

// Hook to check if user has a response for an assessment
export function useCheckAssessmentResponse(assessmentId: string | undefined) {
  return useQuery({
    queryKey: [...RQ_RESILIENCE_LEARNER_KEYS.all, "assessment-response", assessmentId || ""],
    queryFn: () => rqResilienceApi.learner.checkAssessmentResponse(assessmentId!),
    enabled: !!assessmentId,
    staleTime: 0, // Always check fresh
  });
}

// Hook to start assessment
export function useStartAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assessmentId: string) =>
      rqResilienceApi.responses.start(assessmentId),
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_LEARNER_KEYS.assessments(),
      });
      return data;
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to start assessment"
      );
      throw error;
    },
  });
}

// Hook to set career stage
export function useSetCareerStage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      responseId,
      careerStage,
    }: {
      responseId: string;
      careerStage: string;
    }) => rqResilienceApi.responses.setCareerStage(responseId, careerStage),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_LEARNER_KEYS.responseQuestions(
          variables.responseId
        ),
      });
      toast.success("Career stage saved");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to save career stage"
      );
      throw error;
    },
  });
}

// Hook to save answers
export function useSaveAnswers() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      responseId,
      answers,
      currentQuestionIndex,
    }: {
      responseId: string;
      answers: Array<{ questionId: string; answerValue: number }>;
      currentQuestionIndex: number;
    }) =>
      rqResilienceApi.responses.saveAnswers(responseId, {
        answers,
        currentQuestionIndex,
      }),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_LEARNER_KEYS.responseQuestions(
          variables.responseId
        ),
      });
      toast.success("Answers saved successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to save answers"
      );
      throw error;
    },
  });
}

// Hook to submit assessment
export function useSubmitAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (responseId: string) =>
      rqResilienceApi.responses.submit(responseId),
    onSuccess: (_, responseId) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_LEARNER_KEYS.responseQuestions(responseId),
      });
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_LEARNER_KEYS.responseResults(responseId),
      });
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_LEARNER_KEYS.assessments(),
      });
      toast.success("Assessment submitted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to submit assessment"
      );
      throw error;
    },
  });
}

