import { rqResilienceApi } from "@/services/rq-resilience-api";
import {
  AssessmentsQueryParams,
  CreateAssessmentDto,
  CreateQuestionDto,
  CreateSectionDto,
  UpdateAssessmentDto,
  UpdateSectionDto,
} from "@/types/rq-resilience";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Query keys
export const RQ_RESILIENCE_KEYS = {
  all: ["rq-resilience"] as const,
  assessments: () => [...RQ_RESILIENCE_KEYS.all, "assessments"] as const,
  assessment: (id: string) =>
    [...RQ_RESILIENCE_KEYS.assessments(), id] as const,
  assessmentsList: (params?: AssessmentsQueryParams) =>
    [...RQ_RESILIENCE_KEYS.assessments(), "list", params] as const,
};

// Hook to fetch all assessments
export function useAssessments(params?: AssessmentsQueryParams) {
  return useQuery({
    queryKey: RQ_RESILIENCE_KEYS.assessmentsList(params),
    queryFn: () => rqResilienceApi.assessments.getAll(params),
  });
}

// Hook to fetch single assessment
export function useAssessment(assessmentId: string | undefined) {
  return useQuery({
    queryKey: RQ_RESILIENCE_KEYS.assessment(assessmentId || ""),
    queryFn: () => rqResilienceApi.assessments.getById(assessmentId!),
    enabled:
      !!assessmentId && assessmentId !== "undefined" && assessmentId !== "",
  });
}

// Hook to create assessment
export function useCreateAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateAssessmentDto) =>
      rqResilienceApi.assessments.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessments(),
      });
      toast.success("Assessment created successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to create assessment"
      );
    },
  });
}

// Hook to update assessment
export function useUpdateAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      data,
    }: {
      assessmentId: string;
      data: UpdateAssessmentDto;
    }) => rqResilienceApi.assessments.update(assessmentId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(variables.assessmentId),
      });
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessments(),
      });
      toast.success("Assessment updated successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to update assessment"
      );
    },
  });
}

// Hook to delete assessment
export function useDeleteAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assessmentId: string) =>
      rqResilienceApi.assessments.delete(assessmentId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessments(),
      });
      toast.success("Assessment deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to delete assessment"
      );
    },
  });
}

// Hook to publish assessment
export function usePublishAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assessmentId: string) =>
      rqResilienceApi.assessments.publish(assessmentId),
    onSuccess: (_, assessmentId) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(assessmentId),
      });
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessments(),
      });
      toast.success("Assessment published successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to publish assessment"
      );
    },
  });
}

// Hook to create section
export function useCreateSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      data,
    }: {
      assessmentId: string;
      data: CreateSectionDto;
    }) => rqResilienceApi.sections.create(assessmentId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(variables.assessmentId),
      });
      toast.success("Section created successfully");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create section");
    },
  });
}

// Hook to delete section
export function useDeleteSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sectionId,
      assessmentId,
    }: {
      sectionId: string;
      assessmentId: string;
    }) => rqResilienceApi.sections.delete(sectionId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(variables.assessmentId),
      });
      toast.success("Section deleted successfully");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to delete section");
    },
  });
}

// Hook to reorder sections
export function useReorderSections() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      sectionOrders,
    }: {
      assessmentId: string;
      sectionOrders: { sectionId: string; order: number }[];
    }) => rqResilienceApi.sections.reorder(assessmentId, sectionOrders),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(variables.assessmentId),
      });
      toast.success("Sections reordered successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to reorder sections"
      );
    },
  });
}

// Hook to update section
export function useUpdateSection() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sectionId,
      assessmentId,
      data,
    }: {
      sectionId: string;
      assessmentId: string;
      data: UpdateSectionDto;
    }) => rqResilienceApi.sections.update(sectionId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(variables.assessmentId),
      });
      toast.success("Section updated successfully");
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update section");
    },
  });
}

// Hook to create question
export function useCreateQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      sectionId,
      assessmentId,
      data,
    }: {
      sectionId: string;
      assessmentId: string;
      data: CreateQuestionDto;
    }) => rqResilienceApi.questions.create(sectionId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(variables.assessmentId),
      });
      toast.success("Question created successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to create question"
      );
    },
  });
}

// Hook to delete question
export function useDeleteQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      questionId,
      assessmentId,
    }: {
      questionId: string;
      assessmentId: string;
    }) => rqResilienceApi.questions.delete(questionId),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(variables.assessmentId),
      });
      toast.success("Question deleted successfully");
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to delete question"
      );
    },
  });
}

// Hook to assign assessment to organizations
export function useAssignToOrganizations() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      organizationIds,
    }: {
      assessmentId: string;
      organizationIds: string[];
    }) => rqResilienceApi.assessments.assignToOrganizations(assessmentId, organizationIds),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessment(variables.assessmentId),
      });
      queryClient.invalidateQueries({
        queryKey: RQ_RESILIENCE_KEYS.assessments(),
      });
      toast.success(
        `Assessment assigned to ${variables.organizationIds.length} organization(s) successfully`
      );
    },
    onError: (error: any) => {
      toast.error(
        error?.response?.data?.message || "Failed to assign assessment to organizations"
      );
      throw error; // Re-throw to handle in component
    },
  });
}
