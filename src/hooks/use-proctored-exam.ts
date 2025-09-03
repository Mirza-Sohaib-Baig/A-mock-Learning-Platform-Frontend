import { ExamTimeslotsApiService } from "@/services/exam-timeslots-api";
import { CreateProctoredExamRequest, CreateQuestionRequest, ProctoredExamApiService, UpdateProctoredExamDetailsRequest, UpdateQuestionRequest } from "@/services/proctored-exam-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useProctoredExam(examId?: string) {
  const queryClient = useQueryClient();

  // Get proctored exam details
  const {
    data: exam,
    isLoading: isLoadingExam,
    error: examError,
  } = useQuery({
    queryKey: ["proctored-exam", examId],
    queryFn: () => ProctoredExamApiService.getProctoredExam(examId!),
    enabled: !!examId,
  });

  // Get questions for exam
  const {
    data: questions,
    isLoading: isLoadingQuestions,
    error: questionsError,
  } = useQuery({
    queryKey: ["proctored-exam-questions", examId],
    queryFn: () => ProctoredExamApiService.getQuestions(examId!),
    enabled: !!examId,
  });

  // Debug questions
  console.log("useProctoredExam - Questions Debug:", {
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
    queryFn: () => ProctoredExamApiService.getQuestionCategories(),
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
    queryKey: ["proctored-exam-preview", examId],
    queryFn: () => ProctoredExamApiService.getProctoredExamPreview(examId!),
    enabled: !!examId,
  });

  // Get timeslots for exam
  const {
    data: timeslotsResponse,
    isLoading: isLoadingTimeslots,
    error: timeslotsError,
  } = useQuery({
    queryKey: ["proctored-exam-timeslots", examId],
    queryFn: () => ExamTimeslotsApiService.getExamTimeslots(examId!, { page: 1, limit: 100 }),
    enabled: !!examId,
  });

  // Create proctored exam
  const createExam = useMutation({
    mutationFn: (data: CreateProctoredExamRequest) => ProctoredExamApiService.createProctoredExam(data),
    onSuccess: () => {
      toast.success("Proctored exam created successfully");
      queryClient.invalidateQueries({ queryKey: ["proctored-exam"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create proctored exam");
    },
  });

  // Update proctored exam details
  const updateExamDetails = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: UpdateProctoredExamDetailsRequest }) =>
      ProctoredExamApiService.updateProctoredExamDetails(examId, data),
    onSuccess: () => {
      toast.success("Exam details updated successfully");
      queryClient.invalidateQueries({ queryKey: ["proctored-exam"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update exam details");
    },
  });

  // Create question
  const createQuestion = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: CreateQuestionRequest }) =>
      ProctoredExamApiService.createQuestion(examId, data),
    onSuccess: () => {
      toast.success("Question created successfully");
      queryClient.invalidateQueries({ queryKey: ["proctored-exam-questions"] });
      queryClient.invalidateQueries({ queryKey: ["proctored-exam-preview"] });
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
      ProctoredExamApiService.updateQuestion(questionId, data),
    onSuccess: () => {
      toast.success("Question updated successfully");
      queryClient.invalidateQueries({ queryKey: ["proctored-exam-questions"] });
      queryClient.invalidateQueries({ queryKey: ["proctored-exam-preview"] });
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
    mutationFn: (questionId: string) => ProctoredExamApiService.deleteQuestion(questionId),
    onSuccess: () => {
      toast.success("Question deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["proctored-exam-questions"] });
      queryClient.invalidateQueries({ queryKey: ["proctored-exam-preview"] });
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
      ProctoredExamApiService.publishProctoredExam(examId, data),
    onSuccess: (data) => {
      toast.success("Proctored exam published successfully");
      queryClient.invalidateQueries({ queryKey: ["proctored-exam", examId] });
      // Invalidate related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["proctored-exams"] });
    },
    onError: (error: any) => {
      console.error("Publish proctored exam error:", error);
      
      // Handle authentication errors specifically
      if (error?.response?.status === 401 || error?.response?.status === 403) {
        toast.error("Authentication failed. Please sign in again.");
      } else {
        toast.error(error?.response?.data?.message || "Failed to publish proctored exam");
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
    timeslots: Array.isArray(timeslotsResponse?.data) ? timeslotsResponse.data : [],
    
    // Loading states
    isLoadingExam,
    isLoadingQuestions,
    isLoadingPreview,
    isLoadingCategories,
    isLoadingTimeslots,
    
    // Error states
    examError,
    questionsError,
    previewError,
    categoriesError,
    timeslotsError,
    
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