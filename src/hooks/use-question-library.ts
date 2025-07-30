import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  QuestionLibraryApiService, 
  QuestionLibraryQueryParams, 
  CreateQuestionLibraryRequest, 
  UpdateQuestionLibraryRequest,
  AddQuestionsToExamRequest 
} from "@/services/question-library-api";
import { toast } from "sonner";

export function useQuestionLibrary(params?: QuestionLibraryQueryParams) {
  const queryClient = useQueryClient();

  // Get questions from library
  const {
    data: questionsResponse,
    isLoading: isLoadingQuestions,
    error: questionsError,
    refetch: refetchQuestions,
  } = useQuery({
    queryKey: ["question-library", params],
    queryFn: () => QuestionLibraryApiService.getQuestions(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Get question categories
  const {
    data: categories,
    isLoading: isLoadingCategories,
    error: categoriesError,
  } = useQuery({
    queryKey: ["question-library-categories"],
    queryFn: () => QuestionLibraryApiService.getCategories(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Create question in library
  const createQuestion = useMutation({
    mutationFn: (data: CreateQuestionLibraryRequest) => QuestionLibraryApiService.createQuestion(data),
    onSuccess: () => {
      toast.success("Question created successfully in library");
      // Invalidate all question library queries (with and without params)
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "question-library" 
      });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create question in library");
    },
  });

  // Update question in library
  const updateQuestion = useMutation({
    mutationFn: ({ questionId, data }: { questionId: string; data: UpdateQuestionLibraryRequest }) =>
      QuestionLibraryApiService.updateQuestion(questionId, data),
    onSuccess: () => {
      toast.success("Question updated successfully in library");
      // Invalidate all question library queries (with and without params)
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "question-library" 
      });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update question in library");
    },
  });

  // Delete question from library
  const deleteQuestion = useMutation({
    mutationFn: (questionId: string) => QuestionLibraryApiService.deleteQuestion(questionId),
    onSuccess: () => {
      toast.success("Question deleted successfully from library");
      // Invalidate all question library queries (with and without params)
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "question-library" 
      });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to delete question from library");
    },
  });

  // Duplicate question in library
  const duplicateQuestion = useMutation({
    mutationFn: (questionId: string) => QuestionLibraryApiService.duplicateQuestion(questionId),
    onSuccess: () => {
      toast.success("Question duplicated successfully in library");
      // Invalidate all question library queries (with and without params)
      queryClient.invalidateQueries({ 
        predicate: (query) => query.queryKey[0] === "question-library" 
      });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to duplicate question in library");
    },
  });

  // Add questions from library to exam
  const addQuestionsToExam = useMutation({
    mutationFn: ({ examId, data }: { examId: string; data: AddQuestionsToExamRequest }) =>
      QuestionLibraryApiService.addQuestionsToExam(examId, data),
    onSuccess: () => {
      toast.success("Questions added to exam successfully");
      // Invalidate exam questions queries
      queryClient.invalidateQueries({ queryKey: ["proctored-exam-questions"] });
      queryClient.invalidateQueries({ queryKey: ["practicum-exam-questions"] });
      queryClient.invalidateQueries({ queryKey: ["practice-assignment-questions"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to add questions to exam");
    },
  });

  return {
    // Data
    questions: questionsResponse?.data?.items || [],
    totalQuestions: questionsResponse?.data?.total || 0,
    categories: categories?.data || [],
    
    // Loading states
    isLoadingQuestions,
    isLoadingCategories,
    isCreatingQuestion: createQuestion.isPending,
    isUpdatingQuestion: updateQuestion.isPending,
    isDeletingQuestion: deleteQuestion.isPending,
    isDuplicatingQuestion: duplicateQuestion.isPending,
    isAddingQuestionsToExam: addQuestionsToExam.isPending,
    
    // Error states
    questionsError,
    categoriesError,
    
    // Actions
    createQuestion: createQuestion.mutate,
    updateQuestion: updateQuestion.mutate,
    deleteQuestion: deleteQuestion.mutate,
    duplicateQuestion: duplicateQuestion.mutate,
    addQuestionsToExam: addQuestionsToExam.mutate,
    refetchQuestions,
  };
} 