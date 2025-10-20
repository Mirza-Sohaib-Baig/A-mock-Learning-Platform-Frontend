import {
    SCORMUploadRequest,
    scormImportService
} from "@/services/scorm-import-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Upload SCORM package
export function useUploadSCORM() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: SCORMUploadRequest) => 
      scormImportService.uploadSCORMPackage(request),
    onSuccess: (data) => {
      toast.success("SCORM package uploaded successfully");
      queryClient.invalidateQueries({ queryKey: ["scorm-recent-imports"] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || "Failed to upload SCORM package";
      toast.error(message);
    },
  });
}

// Complete import process
export function useCompleteSCORMImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (importId: string) => 
      scormImportService.completeImport(importId),
    onSuccess: (data) => {
      // Async import started successfully; UI should poll status endpoint
      toast.success("SCORM import started. Tracking progress...");
      queryClient.invalidateQueries({ queryKey: ["scorm-recent-imports"] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || "Failed to complete import";
      toast.error(message);
    },
  });
}

// Get import status
export function useSCORMImportStatus(importId: string | null, enabled: boolean = true) {
  return useQuery({
    queryKey: ["scorm-import-status", importId],
    queryFn: () => scormImportService.getImportStatus(importId!),
    enabled: enabled && !!importId,
    refetchInterval: (data) => {
      // Stop polling if completed, failed, or cancelled
      if (data?.status === "completed" || data?.status === "failed" || data?.status === "cancelled") {
        return false;
      }
      // Poll every 5 seconds for active imports
      return 5000;
    },
  });
}

// Get recent imports
export function useSCORMRecentImports(limit: number = 10) {
  return useQuery({
    queryKey: ["scorm-recent-imports", limit],
    queryFn: () => scormImportService.getRecentImports(limit),
  });
}

// Get import details
export function useSCORMImportDetails(importId: string | null) {
  return useQuery({
    queryKey: ["scorm-import-details", importId],
    queryFn: () => scormImportService.getImportDetails(importId!),
    enabled: !!importId,
  });
}

// Cancel import
export function useCancelSCORMImport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (importId: string) => 
      scormImportService.cancelImport(importId),
    onSuccess: () => {
      toast.success("Import cancelled successfully");
      queryClient.invalidateQueries({ queryKey: ["scorm-recent-imports"] });
    },
    onError: (error: any) => {
      const message = error.response?.data?.message || "Failed to cancel import";
      toast.error(message);
    },
  });
}

// Get all imports (admin)
export function useSCORMAllImports(limit: number = 50, offset: number = 0) {
  return useQuery({
    queryKey: ["scorm-all-imports", limit, offset],
    queryFn: () => scormImportService.getAllImports(limit, offset),
  });
}



