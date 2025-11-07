import { CreatePracticeAssignmentRequest, CreateQuestionRequest, PracticeAssignmentApiService, UpdatePracticeAssignmentDetailsRequest, UpdateQuestionRequest } from "@/services/practice-assignment-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function usePracticeAssignment(examId?: string) {
  const queryClient = useQueryClient();

  // Get proctored exam details
  const {
    data: exam,
    isLoading: isLoadingExam,
    error: examError,
  } = useQuery({
    queryKey: ["practice-assignment-exam", examId],
    queryFn: () => PracticeAssignmentApiService.getPracticeAssignment(examId!),
    enabled: !!examId,
  });

  // Get questions for exam
  const {
    data: questions,
    isLoading: isLoadingQuestions,
    error: questionsError,
  } = useQuery({
    queryKey: ["practice-assignment-exam-questions", examId],
    queryFn: () => PracticeAssignmentApiService.getQuestions(examId!),
    enabled: !!examId,
  });

  // Debug questions
  console.log("usePracticeAssignment - Questions Debug:", {
    examId,
    questions,
    isLoadingQuestions,
    questionsError,
    questionsLength: Array.isArray(questions?.data) ? questions.data.length : 'not array'
  });


  // Get question categories
  const {
    data: categories,
    isLoading: isLoadingCategories,
    error: categoriesError,
  } = useQuery({
    queryKey: ["question-categories"],
    queryFn: () => PracticeAssignmentApiService.getQuestionCategories(),
    staleTime: 0, // Always fetch fresh data
    refetchOnMount: true,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 3,
    retryDelay: 1000,
  });



  // Get proctored exam preview
  const {
    data: preview,
    isLoading: isLoadingPreview,
    error: previewError,
  } = useQuery({
    queryKey: ["practice-assignment-exam-preview", examId],
    queryFn: () => PracticeAssignmentApiService.getPracticeAssignmentPreview(examId!),
    enabled: !!examId,
  });

  // Create proctored exam
  const createExam = useMutation({
    mutationFn: (data: CreatePracticeAssignmentRequest) => PracticeAssignmentApiService.createPracticeAssignment(data),
    onSuccess: () => {
      toast.success("Practice assignment exam created successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create practice assignment exam");
    },
  });

  // Update proctored exam details
  const updateExamDetails = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: UpdatePracticeAssignmentDetailsRequest }) =>
      PracticeAssignmentApiService.updatePracticeAssignmentDetails(examId, data),
    onSuccess: () => {
      toast.success("Exam details updated successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update exam details");
    },
  });

  // Create question
  const createQuestion = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: CreateQuestionRequest }) =>
      PracticeAssignmentApiService.createQuestion(examId, data),
    onSuccess: () => {
      toast.success("Question created successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam-questions"] });
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam-preview"] });
      // Also invalidate question library queries to refresh the library
      queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] === "question-library"
      });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create question");
    },
  });

  // Update question
  const updateQuestion = useMutation({
    mutationFn: ({ questionId, data }: { questionId: string; data: UpdateQuestionRequest }) =>
      PracticeAssignmentApiService.updateQuestion(questionId, data),
    onSuccess: () => {
      toast.success("Question updated successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam-questions"] });
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam-preview"] });
      // Also invalidate question library queries to refresh the library
      queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] === "question-library"
      });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update question");
    },
  });

  // Delete question
  const deleteQuestion = useMutation({
    mutationFn: (questionId: string) => PracticeAssignmentApiService.deleteQuestion(questionId),
    onSuccess: () => {
      toast.success("Question deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam-questions"] });
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam-preview"] });
      // Also invalidate question library queries to refresh the library
      queryClient.invalidateQueries({
        predicate: (query) => query.queryKey[0] === "question-library"
      });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to delete question");
    },
  });

  // Publish proctored exam
  const publishExam = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: { status: string; isActive: boolean } }) =>
      PracticeAssignmentApiService.publishPracticeAssignment(examId, data),
    onSuccess: (data) => {
      toast.success("Practice assignment exam published successfully");
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exam", examId] });
      // Invalidate related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-exams"] });
      // Invalidate exams list to refresh the main page
      queryClient.invalidateQueries({ queryKey: ["exams"] });
    },
    onError: (error: any) => {
      console.error("Publish practice assignment exam error:", error);

      // Handle authentication errors specifically
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
      } else {
        toast.error(error?.response?.data?.message || "Failed to publish practice assignment exam");
      }
    },
  });

  // Log categories error if any
  if (categoriesError) {
    console.error("Categories API error:", categoriesError);
  }

  // Ensure categories are always an array
  const safeCategories = Array.isArray(categories?.data) ? categories.data :
    Array.isArray(categories) ? categories : [];

  return {
    // Data
    exam: exam?.data,
    questions: Array.isArray(questions?.data) ? questions.data : [],
    preview: preview?.data,
    categories: safeCategories,

    // Loading states
    isLoadingExam,
    isLoadingQuestions,
    isLoadingPreview,
    isLoadingCategories,

    // Error states
    examError,
    questionsError,
    previewError,
    categoriesError,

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