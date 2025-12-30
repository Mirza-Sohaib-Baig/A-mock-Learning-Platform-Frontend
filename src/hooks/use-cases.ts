import { CasesApiService, CreateCaseRequest, GetCasesParams } from "@/services/cases-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useCases(params: GetCasesParams = {}) {
  return useQuery({
    queryKey: ["cases", params],
    queryFn: () => CasesApiService.getCases(params),
    staleTime: 0, // Always fetch fresh data
  });
}

export function useCaseById(caseId: string, enabled: boolean = true) {
  return useQuery({
    queryKey: ["case", caseId],
    queryFn: () => CasesApiService.getCaseById(caseId),
    enabled: enabled && !!caseId,
    staleTime: 0,
  });
}

export function useCreateCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateCaseRequest) => CasesApiService.createCase(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast.success("Case created successfully");
    },
    onError: (error: any) => {
      console.error("Error creating case:", error);
      toast.error(error?.response?.data?.message || "Failed to create case. Please try again.");
    },
  });
}

export function useUpdateCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ caseId, data }: { caseId: string; data: Partial<CreateCaseRequest> }) =>
      CasesApiService.updateCase(caseId, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      queryClient.invalidateQueries({ queryKey: ["case", variables.caseId] });
      toast.success("Case updated successfully");
    },
    onError: (error: any) => {
      console.error("Error updating case:", error);
      toast.error(error?.response?.data?.message || "Failed to update case. Please try again.");
    },
  });
}

export function useDeleteCase() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (caseId: string) => CasesApiService.deleteCase(caseId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["cases"] });
      toast.success("Case deleted successfully");
    },
    onError: (error: any) => {
      console.error("Error deleting case:", error);
      toast.error(error?.response?.data?.message || "Failed to delete case. Please try again.");
    },
  });
}

