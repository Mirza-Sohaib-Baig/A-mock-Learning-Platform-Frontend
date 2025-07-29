"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ProctoredExamApiService } from "@/services/proctored-exam-api";

export function usePracticeAssignment(examId?: string) {
  const queryClient = useQueryClient();

  // Get practice assignment details (using proctored endpoint)
  const exam = useQuery({
    queryKey: ["practice-assignment", examId],
    queryFn: () => ProctoredExamApiService.getProctoredExam(examId!),
    enabled: !!examId,
  });

  // Get questions for the exam
  const questions = useQuery({
    queryKey: ["practice-assignment-questions", examId],
    queryFn: () => ProctoredExamApiService.getQuestions(examId!),
    enabled: !!examId,
  });

  // Get practice assignment preview (using proctored endpoint)
  const preview = useQuery({
    queryKey: ["practice-assignment-preview", examId],
    queryFn: () => ProctoredExamApiService.getProctoredExamPreview(examId!),
    enabled: !!examId,
  });

  // Get question categories (using proctored endpoint)
  const categories = useQuery({
    queryKey: ["question-categories"],
    queryFn: () => ProctoredExamApiService.getQuestionCategories(),
  });

  // Create practice assignment (using proctored endpoint with practice_assignment type)
  const createExam = useMutation({
    mutationFn: (data: any) => ProctoredExamApiService.createProctoredExam({
      ...data,
      examType: "practice_assignment"
    }),
    onSuccess: (data) => {
      toast.success("Practice assignment created successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create practice assignment");
    },
  });

  // Update practice assignment details (using proctored endpoint)
  const updateExamDetails = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: any }) =>
      ProctoredExamApiService.updateProctoredExamDetails(examId, {
        ...data,
        examType: "practice_assignment"
      }),
    onSuccess: () => {
      toast.success("Practice assignment details updated successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update practice assignment details");
    },
  });

  // Create question (using proctored endpoint)
  const createQuestion = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: any }) =>
      ProctoredExamApiService.createQuestion(examId, data),
    onSuccess: () => {
      toast.success("Question created successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-questions"] });
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-preview"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create question");
    },
  });

  // Update question (using proctored endpoint)
  const updateQuestion = useMutation({
    mutationFn: ({ questionId, data }: { questionId: string; data: any }) =>
      ProctoredExamApiService.updateQuestion(questionId, data),
    onSuccess: () => {
      toast.success("Question updated successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-questions"] });
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-preview"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update question");
    },
  });

  // Delete question (using proctored endpoint)
  const deleteQuestion = useMutation({
    mutationFn: (questionId: string) => ProctoredExamApiService.deleteQuestion(questionId),
    onSuccess: () => {
      toast.success("Question deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-questions"] });
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-preview"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to delete question");
    },
  });

  // Publish practice assignment (using proctored endpoint)
  const publishExam = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: { status: string; isActive: boolean } }) =>
      ProctoredExamApiService.publishProctoredExam(examId, data),
    onSuccess: () => {
      toast.success("Practice assignment published successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment"] });
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-preview"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to publish practice assignment");
    },
  });



  // Log categories error if any
  if (categories.error) {
    console.error("Categories API error:", categories.error);
  }

  return {
    // Data
    exam: exam?.data?.data,
    questions: Array.isArray(questions?.data) ? questions.data : [],
    preview: preview?.data?.data,
    categories: Array.isArray(categories?.data) ? categories.data : [],
    
    // Loading states
    isLoadingExam: exam.isLoading,
    isLoadingQuestions: questions.isLoading,
    isLoadingPreview: preview.isLoading,
    isLoadingCategories: categories.isLoading,
    
    // Error states
    examError: exam.error,
    questionsError: questions.error,
    previewError: preview.error,
    categoriesError: categories.error,
    
    // Mutations
    createExam,
    isCreating: createExam.isPending,
    updateExamDetails,
    isUpdatingDetails: updateExamDetails.isPending,
    createQuestion,
    isCreatingQuestion: createQuestion.isPending,
    updateQuestion,
    isUpdatingQuestion: updateQuestion.isPending,
    deleteQuestion,
    isDeletingQuestion: deleteQuestion.isPending,
    publishExam,
    isPublishing: publishExam.isPending,
  };
} 