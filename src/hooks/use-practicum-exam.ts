import { PracticumExamApiService } from "@/services/practicum-exam-api";
import {
    CreatePracticumExamRequest,
    GradePracticumInstanceRequest,
    PublishExamRequest,
    SubmitPracticumSolutionRequest,
    UpdateExamDetailsRequest,
    UpdateProblemRequest,
    UpdateRubricRequest,
} from "@/types/practicum-exam";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function usePracticumExam(examId?: string) {
  const queryClient = useQueryClient();

  // Get exam by ID
  const {
    data: exam,
    isLoading: isLoadingExam,
    error: examError,
  } = useQuery({
    queryKey: ["practicum-exam", examId],
    queryFn: () => PracticumExamApiService.getExamById(examId!),
    enabled: !!examId,
  });

  // Get exam preview
  const {
    data: preview,
    isLoading: isLoadingPreview,
    error: previewError,
  } = useQuery({
    queryKey: ["practicum-exam-preview", examId],
    queryFn: () => PracticumExamApiService.getExamPreview(examId!),
    enabled: !!examId,
  });

  // Get complete exam data for review tab
  const {
    data: completeExam,
    isLoading: isLoadingCompleteExam,
    error: completeExamError,
  } = useQuery({
    queryKey: ["practicum-exam-complete", examId],
    queryFn: () => PracticumExamApiService.getCompleteExam(examId!),
    enabled: !!examId,
  });

  // Create exam mutation
  const createExamMutation = useMutation({
    mutationFn: (data: CreatePracticumExamRequest) => PracticumExamApiService.createExam(data),
    onSuccess: (data) => {
      toast.success("Practicum exam created successfully");
      queryClient.setQueryData(["practicum-exam", data.examId], data);
    },
    onError: (error) => {
      toast.error("Failed to create practicum exam");
      console.error("Create exam error:", error);
    },
  });

  // Update exam details mutation
  const updateExamDetailsMutation = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: UpdateExamDetailsRequest }) =>
      PracticumExamApiService.updateExamDetails(examId, data),
    onSuccess: (data) => {
      toast.success("Exam details updated successfully");
      // Use broader invalidation like proctored exam to avoid form re-rendering
      queryClient.invalidateQueries({ queryKey: ["practicum-exam"] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-preview"] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-complete"] });
    },
    onError: (error) => {
      toast.error("Failed to update exam details");
      console.error("Update exam details error:", error);
    },
  });

  // Update problem mutation
  const updateProblemMutation = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: UpdateProblemRequest }) =>
      PracticumExamApiService.updateProblem(examId, data),
    onSuccess: (data) => {
      toast.success("Problem definition updated successfully");
      // Use broader invalidation like proctored exam to avoid form re-rendering
      queryClient.invalidateQueries({ queryKey: ["practicum-exam"] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-preview"] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-complete"] });
    },
    onError: (error) => {
      toast.error("Failed to update problem definition");
      console.error("Update problem error:", error);
    },
  });

  // Update rubric mutation
  const updateRubricMutation = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: UpdateRubricRequest }) =>
      PracticumExamApiService.updateRubric(examId, data),
    onSuccess: (data) => {
      toast.success("Rubric updated successfully");
      // Use broader invalidation like proctored exam to avoid form re-rendering
      queryClient.invalidateQueries({ queryKey: ["practicum-exam"] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-preview"] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-complete"] });
    },
    onError: (error) => {
      toast.error("Failed to update rubric");
      console.error("Update rubric error:", error);
    },
  });

  // Publish exam mutation
  const publishExamMutation = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: PublishExamRequest }) =>
      PracticumExamApiService.publishExam(examId, data),
    onSuccess: (data) => {
      toast.success("Exam published successfully");
      queryClient.invalidateQueries({ queryKey: ["practicum-exam", examId] });
      // Invalidate related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["practicum-exams"] });
      // Invalidate exams list to refresh the main page
      queryClient.invalidateQueries({ queryKey: ["exams"] });
    },
    onError: (error: any) => {
      console.error("Publish exam error:", error);
      
      // Handle authentication errors specifically
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
        // Don't show the generic error message for auth errors
      } else {
        toast.error("Failed to publish exam. Please try again.");
      }
    },
  });

  return {
    // Data
    exam: (exam as any)?.data || exam, // Handle both wrapped and direct data structures
    preview,
    completeExam,
    
    // Loading states
    isLoadingExam,
    isLoadingPreview,
    isLoadingCompleteExam,
    
    // Error states
    examError,
    previewError,
    completeExamError,
    
    // Mutations
    createExam: createExamMutation.mutate,
    isCreating: createExamMutation.isPending,
    
    updateExamDetails: updateExamDetailsMutation.mutate,
    isUpdatingDetails: updateExamDetailsMutation.isPending,
    
    updateProblem: updateProblemMutation.mutate,
    isUpdatingProblem: updateProblemMutation.isPending,
    
    updateRubric: updateRubricMutation.mutate,
    isUpdatingRubric: updateRubricMutation.isPending,
    
    publishExam: publishExamMutation.mutate,
    isPublishing: publishExamMutation.isPending,
  };
}

// Hook for student-facing functionality
export function usePracticumExamStudent() {
  const queryClient = useQueryClient();

  // Get available exams
  const {
    data: availableExams,
    isLoading: isLoadingAvailableExams,
    error: availableExamsError,
  } = useQuery({
    queryKey: ["practicum-exams-available"],
    queryFn: () => PracticumExamApiService.getAvailableExams(),
  });

  // Get my instances
  const {
    data: myInstances,
    isLoading: isLoadingMyInstances,
    error: myInstancesError,
  } = useQuery({
    queryKey: ["practicum-exam-instances"],
    queryFn: () => PracticumExamApiService.getMyInstances(),
  });

  // Start exam mutation
  const startExamMutation = useMutation({
    mutationFn: (examId: string) => PracticumExamApiService.startExam(examId),
    onSuccess: (data) => {
      toast.success("Exam started successfully");
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-instances"] });
    },
    onError: (error) => {
      toast.error("Failed to start exam");
      console.error("Start exam error:", error);
    },
  });

  // Submit solution mutation
  const submitSolutionMutation = useMutation({
    mutationFn: ({ instanceId, data }: { instanceId: string; data: SubmitPracticumSolutionRequest }) =>
      PracticumExamApiService.submitSolution(instanceId, data),
    onSuccess: (data) => {
      toast.success("Solution submitted successfully");
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-instances"] });
    },
    onError: (error) => {
      toast.error("Failed to submit solution");
      console.error("Submit solution error:", error);
    },
  });

  return {
    // Data
    availableExams,
    myInstances,
    
    // Loading states
    isLoadingAvailableExams,
    isLoadingMyInstances,
    
    // Error states
    availableExamsError,
    myInstancesError,
    
    // Mutations
    startExam: startExamMutation.mutate,
    isStartingExam: startExamMutation.isPending,
    
    submitSolution: submitSolutionMutation.mutate,
    isSubmittingSolution: submitSolutionMutation.isPending,
  };
}

// Hook for instructor grading functionality
export function usePracticumExamGrading(examId?: string) {
  const queryClient = useQueryClient();

  // Grade instance mutation
  const gradeInstanceMutation = useMutation({
    mutationFn: ({ instanceId, data }: { instanceId: string; data: GradePracticumInstanceRequest }) =>
      PracticumExamApiService.gradeInstance(instanceId, data),
    onSuccess: (data) => {
      toast.success("Instance graded successfully");
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-instances"] });
    },
    onError: (error) => {
      toast.error("Failed to grade instance");
      console.error("Grade instance error:", error);
    },
  });

  // Get exam analytics
  const {
    data: analytics,
    isLoading: isLoadingAnalytics,
    error: analyticsError,
  } = useQuery({
    queryKey: ["practicum-exam-analytics", examId],
    queryFn: () => PracticumExamApiService.getExamAnalytics(examId!),
    enabled: !!examId,
  });

  return {
    // Data
    analytics,
    
    // Loading states
    isLoadingAnalytics,
    
    // Error states
    analyticsError,
    
    // Mutations
    gradeInstance: gradeInstanceMutation.mutate,
    isGradingInstance: gradeInstanceMutation.isPending,
  };
} 