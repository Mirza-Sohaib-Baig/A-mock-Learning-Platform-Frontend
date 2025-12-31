import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ExamsApiService, ExamsQueryParams, ExamApiResponse } from "@/services/exams-api";
import { toast } from "sonner";

export function useExams(params: ExamsQueryParams = {}, enabled: boolean = true) {
  return useQuery({
    queryKey: ["exams", params],
    queryFn: () => ExamsApiService.getExams(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    enabled,
  });
}

export function useDeleteExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (examId: string) => ExamsApiService.deleteExam(examId),
    onSuccess: () => {
      toast.success("Exam deleted successfully");
      // Invalidate all exam-related queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ["exams"] });
    },
    onError: (error: any) => {
      console.error("Failed to delete exam:", error);
      
      // Handle authentication errors specifically
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
      } else if (error?.response?.status === 404) {
        toast.error("Exam not found. It may have been already deleted.");
      } else if (error?.response?.status === 409) {
        toast.error("Cannot delete exam. It may be in use or have active submissions.");
      } else {
        toast.error(error?.response?.data?.message || "Failed to delete exam. Please try again.");
      }
    },
  });
}

export function useDuplicateExam() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (examId: string) => ExamsApiService.duplicateExam(examId),
    onSuccess: (data) => {
      toast.success("Exam duplicated successfully");
      // Invalidate all exam-related queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ["exams"] });
      
      // Optionally, you could navigate to the duplicated exam for editing
      // if the API returns the new exam ID
      if (data?.data?.examId) {
        console.log("Duplicated exam ID:", data.data.examId);
      }
    },
    onError: (error: any) => {
      console.error("Failed to duplicate exam:", error);
      
      // Handle authentication errors specifically
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
      } else if (error?.response?.status === 404) {
        toast.error("Exam not found. It may have been deleted.");
      } else if (error?.response?.status === 409) {
        toast.error("Cannot duplicate exam. It may be in an invalid state.");
      } else if (error?.response?.status === 422) {
        toast.error("Cannot duplicate exam. Please check the exam configuration.");
      } else {
        toast.error(error?.response?.data?.message || "Failed to duplicate exam. Please try again.");
      }
    },
  });
}

export function useDuplicateAsPostAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (examId: string) => ExamsApiService.duplicateAsPostAssessment(examId),
    onSuccess: (data) => {
      toast.success("Post-Assessment created successfully");
      // Invalidate all exam-related queries to refresh the data
      queryClient.invalidateQueries({ queryKey: ["exams"] });
      
      if (data?.data?.examId) {
        console.log("Created post-assessment ID:", data.data.examId);
      }
    },
    onError: (error: any) => {
      console.error("Failed to create post-assessment:", error);
      
      // Handle authentication errors specifically
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
      } else if (error?.response?.status === 400) {
        toast.error(error?.response?.data?.message || "Only Pre-Assessment exams can be duplicated as Post-Assessments");
      } else if (error?.response?.status === 404) {
        toast.error("Pre-Assessment not found. It may have been deleted.");
      } else if (error?.response?.status === 409) {
        toast.error(error?.response?.data?.message || "A Post-Assessment already exists for this course");
      } else {
        toast.error(error?.response?.data?.message || "Failed to create post-assessment. Please try again.");
      }
    },
  });
} 