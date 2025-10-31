import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ReportsApiService } from "@/services/reports-api";
import { GenerateReportDto } from "@/types/reports";
import { toast } from "sonner";

/**
 * Hook to fetch all reports for the current user
 */
export function useReports() {
  return useQuery({
    queryKey: ["reports"],
    queryFn: () => ReportsApiService.listReports(),
    staleTime: 2 * 60 * 1000, // 2 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

/**
 * Hook to fetch a specific report with fresh data
 */
export function useReport(reportId: string | null) {
  return useQuery({
    queryKey: ["reports", reportId],
    queryFn: () => {
      if (!reportId) throw new Error("Report ID is required");
      return ReportsApiService.getReportById(reportId);
    },
    enabled: !!reportId,
    staleTime: 0, // Always fetch fresh data
    gcTime: 5 * 60 * 1000, // 5 minutes
  });
}

/**
 * Hook to generate a new report
 */
export function useGenerateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (filters: GenerateReportDto) =>
      ReportsApiService.generateReport(filters),
    onSuccess: (response) => {
      toast.success("Report generated successfully");
      // Invalidate reports list to show the new report
      queryClient.invalidateQueries({ queryKey: ["reports"] });
      return response;
    },
    onError: (error: any) => {
      console.error("Failed to generate report:", error);

      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
      } else if (error?.response?.status === 400) {
        toast.error(
          error?.response?.data?.message ||
            "Invalid filters. Please check your selections."
        );
      } else if (error?.response?.status === 422) {
        toast.error("At least one filter must be selected to generate a report.");
      } else {
        toast.error(
          error?.response?.data?.message ||
            "Failed to generate report. Please try again."
        );
      }
    },
  });
}

/**
 * Hook to delete a report
 */
export function useDeleteReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reportId: string) => ReportsApiService.deleteReport(reportId),
    onSuccess: () => {
      toast.success("Report deleted successfully");
      // Invalidate reports list to refresh the data
      queryClient.invalidateQueries({ queryKey: ["reports"] });
    },
    onError: (error: any) => {
      console.error("Failed to delete report:", error);

      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("You don't have permission to delete this report.");
      } else if (error?.response?.status === 404) {
        toast.error("Report not found. It may have been already deleted.");
      } else {
        toast.error(
          error?.response?.data?.message ||
            "Failed to delete report. Please try again."
        );
      }
    },
  });
}

/**
 * Hook to regenerate a report with fresh data
 */
export function useRegenerateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (reportId: string) => ReportsApiService.getReportById(reportId),
    onSuccess: (response, reportId) => {
      toast.success("Report regenerated with fresh data");
      // Invalidate the specific report query to refresh the data
      queryClient.invalidateQueries({ queryKey: ["reports", reportId] });
      return response;
    },
    onError: (error: any) => {
      console.error("Failed to regenerate report:", error);

      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
      } else if (error?.response?.status === 404) {
        toast.error("Report not found.");
      } else {
        toast.error(
          error?.response?.data?.message ||
            "Failed to regenerate report. Please try again."
        );
      }
    },
  });
}

