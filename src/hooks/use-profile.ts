import { useUser } from "@/hooks/use-user";
import { ProfileAPI } from "@/services/profile-api";
import {
    AnswerQuestionRequest,
    CreateCareerObjectiveRequest,
    CreateCertificateRequest,
    CreateEmploymentRequest,
    CreateLearningGoalRequest,
    UpdateProfileVisibilityRequest
} from "@/types/profile";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Query keys for React Query
export const profileQueryKeys = {
  all: ["profile"] as const,
  profile: () => [...profileQueryKeys.all, "basic"] as const,
  questions: () => [...profileQueryKeys.all, "questions"] as const,
  answers: () => [...profileQueryKeys.all, "answers"] as const,
  careerObjectives: () => [...profileQueryKeys.all, "career-objectives"] as const,
  learningGoals: () => [...profileQueryKeys.all, "learning-goals"] as const,
  employmentHistory: () => [...profileQueryKeys.all, "employment-history"] as const,
  certificates: () => [...profileQueryKeys.all, "certificates"] as const,
  completion: () => [...profileQueryKeys.all, "completion"] as const,
  complete: () => [...profileQueryKeys.all, "complete"] as const,
  resume: () => [...profileQueryKeys.all, "resume"] as const,
  profileImage: () => [...profileQueryKeys.all, "profile-image"] as const,
  bannerImage: () => [...profileQueryKeys.all, "banner-image"] as const,
  publicProfile: (userId: string) => [...profileQueryKeys.all, "public", userId] as const,
  sectionVisibility: (userId: string, section: string) => [...profileQueryKeys.all, "visibility", userId, section] as const,
};

// Basic Profile
export function useProfile({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled,
    queryKey: profileQueryKeys.profile(),
    queryFn: async () => {
      const response = await ProfileAPI.getProfile();
      return response.data;
    },
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await ProfileAPI.updateProfile(data);
      return response.data;
    },
    onSuccess: async () => {
      // Invalidate and refetch profile data immediately
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
      // Refetch immediately to ensure UI updates
      await queryClient.refetchQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

// Profile Questions
export function useProfileQuestions(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: profileQueryKeys.questions(),
    queryFn: async () => {
      const response = await ProfileAPI.getProfileQuestions();
      return response.data;
    },
    enabled: options?.enabled !== false, // Default to true if not specified
  });
}

export function useUserAnswers(options?: { enabled?: boolean }) {
  return useQuery({
    queryKey: profileQueryKeys.answers(),
    queryFn: async () => {
      const response = await ProfileAPI.getUserAnswers();
      return response.data;
    },
    enabled: options?.enabled !== false, // Default to true if not specified
  });
}

export function useAnswerQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: AnswerQuestionRequest) => {
      const response = await ProfileAPI.answerQuestion(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.answers() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useUpdateAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ answerId, data }: { answerId: string; data: AnswerQuestionRequest }) => {
      const response = await ProfileAPI.updateAnswer(answerId, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.answers() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

// Career Objectives
export function useCareerObjectives() {
  return useQuery({
    queryKey: profileQueryKeys.careerObjectives(),
    queryFn: async () => {
      const response = await ProfileAPI.getCareerObjectives();
      return response.data;
    },
  });
}

export function useCreateCareerObjective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCareerObjectiveRequest) => {
      const response = await ProfileAPI.createCareerObjective(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.careerObjectives() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useUpdateCareerObjective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ objectiveId, data }: { objectiveId: string; data: CreateCareerObjectiveRequest }) => {
      const response = await ProfileAPI.updateCareerObjective(objectiveId, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.careerObjectives() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useDeleteCareerObjective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteCareerObjective,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.careerObjectives() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

// Learning Goals
export function useLearningGoals() {
  return useQuery({
    queryKey: profileQueryKeys.learningGoals(),
    queryFn: async () => {
      const response = await ProfileAPI.getLearningGoals();
      return response.data;
    },
  });
}

export function useCreateLearningGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateLearningGoalRequest) => {
      const response = await ProfileAPI.createLearningGoal(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.learningGoals() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useUpdateLearningGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ goalId, data }: { goalId: string; data: CreateLearningGoalRequest }) => {
      const response = await ProfileAPI.updateLearningGoal(goalId, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.learningGoals() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useDeleteLearningGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteLearningGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.learningGoals() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

// Employment History
export function useEmploymentHistory() {
  return useQuery({
    queryKey: profileQueryKeys.employmentHistory(),
    queryFn: async () => {
      const response = await ProfileAPI.getEmploymentHistory();
      return response.data;
    },
  });
}

export function useCreateEmployment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateEmploymentRequest) => {
      const response = await ProfileAPI.createEmployment(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.employmentHistory() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useUpdateEmployment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ employmentId, data }: { employmentId: string; data: CreateEmploymentRequest }) => {
      const response = await ProfileAPI.updateEmployment(employmentId, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.employmentHistory() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useDeleteEmployment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteEmployment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.employmentHistory() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

// Certificates
export function useCertificates() {
  return useQuery({
    queryKey: profileQueryKeys.certificates(),
    queryFn: async () => {
      const response = await ProfileAPI.getCertificates();
      return response.data;
    },
  });
}

export function useCreateCertificate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: CreateCertificateRequest) => {
      const response = await ProfileAPI.createCertificate(data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.certificates() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useUpdateCertificate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ certificateId, data }: { certificateId: string; data: CreateCertificateRequest }) => {
      const response = await ProfileAPI.updateCertificate(certificateId, data);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.certificates() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

export function useDeleteCertificate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteCertificate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.certificates() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
    },
  });
}

// Profile Completion
export function useProfileCompletion() {
  return useQuery({
    queryKey: profileQueryKeys.completion(),
    queryFn: async () => {
      const response = await ProfileAPI.getProfileCompletion();
      return response.data;
    },
  });
}

export function useCompleteProfile() {
  return useQuery({
    queryKey: profileQueryKeys.complete(),
    queryFn: async () => {
      const response = await ProfileAPI.getCompleteProfile();
      return response.data;
    },
  });
}

// Utility hook to get profile completion percentage
export function useProfileCompletionPercentage() {
  const { data: completion } = useProfileCompletion();
  return completion?.completionPercentage || 0;
}

// Utility hook to check if profile is complete
export function useIsProfileComplete() {
  const { data: completion } = useProfileCompletion();
  return completion?.completionPercentage === 100;
}

// Custom hook to calculate completion based on required questions and answers
export function useProfileCompletionCalculation() {
  const user = useUser((state) => state.user);
  const learnerRoles = ["Learner", "Student", "learner", "student"];
  const isLearner = user ? learnerRoles.some(role => user.roles.includes(role)) : true; // Default to true for safety
  
  const { data: questions, isLoading: questionsLoading, error: questionsError } = useProfileQuestions({
    enabled: isLearner, // Only fetch for learners
  });
  const { data: answers, isLoading: answersLoading, error: answersError } = useUserAnswers({
    enabled: isLearner, // Only fetch for learners
  });

  const requiredQuestions = (questions || []).filter((q) => q.isActive && q.isRequired);
  const answeredRequiredQuestions = (answers || []).filter((answer) =>
    requiredQuestions.some((q) => q.id === answer.question.id)
  );

  // Debug logging to see what's happening
  console.log('=== PROFILE COMPLETION DEBUG ===');
  console.log('All questions:', questions);
  console.log('All answers:', answers);
  console.log('Required questions:', requiredQuestions);
  console.log('Answered required questions:', answeredRequiredQuestions);
  console.log('Required questions length:', requiredQuestions.length);
  console.log('Answered required questions length:', answeredRequiredQuestions.length);

  // Check each required question individually
  requiredQuestions.forEach((question, index) => {
    const hasAnswer = (answers || []).some((answer) => answer.question.id === question.id);
    console.log(`Question ${index + 1} (${question.id}): "${question.questionText}" - Has answer: ${hasAnswer}`);
  });

  // Check if all required questions have been answered
  const isComplete = requiredQuestions.length > 0 &&
    requiredQuestions.every((question) =>
      (answers || []).some((answer) => answer.question.id === question.id)
    );

  const completionPercentage = requiredQuestions.length > 0
    ? Math.round((answeredRequiredQuestions.length / requiredQuestions.length) * 100)
    : 0;

  const missingQuestions = requiredQuestions
    .filter((q: any) => !(answers || []).some((a: any) => a.questionId === q.id))
    .map((q: any) => q.questionText);

  // For admin users, return default values without making API calls
  if (!isLearner) {
    return {
      completionPercentage: 100, // Assume complete for admins
      totalRequiredQuestions: 0,
      answeredRequiredQuestions: 0,
      missingQuestions: [],
      isComplete: true,
      isLoading: false,
      hasError: false
    };
  }

  return {
    completionPercentage,
    totalRequiredQuestions: requiredQuestions.length,
    answeredRequiredQuestions: answeredRequiredQuestions.length,
    missingQuestions,
    isComplete,
    isLoading: questionsLoading || answersLoading,
    hasError: questionsError || answersError
  };
}

// Resume Management
export function useResume() {
  return useQuery({
    queryKey: profileQueryKeys.resume(),
    queryFn: async () => {
      const response = await ProfileAPI.getResume();
      return response.data;
    },
  });
}

export function useUploadResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ file, title, description }: { file: File; title: string; description?: string }) => {
      const response = await ProfileAPI.uploadResume(file, title, description);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.resume() });
    },
  });
}

export function useDeleteResume() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteResume,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.resume() });
    },
  });
}

// Profile & Banner Image Management
export function useProfileImage() {
  return useQuery({
    queryKey: profileQueryKeys.profileImage(),
    queryFn: async () => {
      const response = await ProfileAPI.getProfileImage();
      return response.data;
    },
  });
}

export function useBannerImage() {
  return useQuery({
    queryKey: profileQueryKeys.bannerImage(),
    queryFn: async () => {
      const response = await ProfileAPI.getBannerImage();
      return response.data;
    },
  });
}

export function useUploadProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const response = await ProfileAPI.uploadProfileImage(file);
      return response.data;
    },
    onSuccess: async (data) => {
      // Invalidate profile queries to refetch updated data
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.profileImage() });
      
      // Also invalidate all profile-related queries to ensure fresh data
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.all });
      
      // Refetch immediately to ensure UI updates
      await queryClient.refetchQueries({ queryKey: profileQueryKeys.profile() });
      
      // Force refetch of profile data immediately
      queryClient.refetchQueries({ queryKey: profileQueryKeys.profile() });
      
      console.log("Profile image upload successful:", data);
    },
  });
}

export function useUploadBannerImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (file: File) => {
      const response = await ProfileAPI.uploadBannerImage(file);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.bannerImage() });
    },
  });
}

export function useDeleteProfileImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteProfileImage,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      await queryClient.invalidateQueries({ queryKey: profileQueryKeys.profileImage() });
      // Refetch immediately to ensure UI updates
      await queryClient.refetchQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function useDeleteBannerImage() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteBannerImage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.bannerImage() });
    },
  });
}

export function useDownloadUserData() {
  return useMutation({
    mutationFn: ProfileAPI.downloadUserData,
    onSuccess: (data) => {
      // Extract pdfBase64 and filename from response
      const { pdfBase64, filename } = data;
      
      // Create download link and trigger download
      const link = document.createElement('a');
      link.href = `data:application/pdf;base64,${pdfBase64}`;
      link.download = filename || 'account-data.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    },
    onError: (error: any) => {
      console.error("Failed to download user data:", error);
      // The error will be handled in the component
    },
  });
}

// Profile Visibility Management
export function useUpdateProfileVisibility() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: UpdateProfileVisibilityRequest) => {
      const response = await ProfileAPI.updateProfileVisibility(data);
      return response.data;
    },
    onSuccess: () => {
      // Invalidate and refetch profile data
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
    },
  });
}

export function usePublicUserProfile(userId: string, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    enabled: enabled && !!userId,
    queryKey: profileQueryKeys.publicProfile(userId),
    queryFn: async () => {
      const response = await ProfileAPI.getPublicUserProfile(userId);
      return response.data;
    },
  });
}

export function useProfileSectionVisibility(
  userId: string, 
  section: string, 
  { enabled = true }: { enabled?: boolean } = {}
) {
  return useQuery({
    enabled: enabled && !!userId && !!section,
    queryKey: profileQueryKeys.sectionVisibility(userId, section),
    queryFn: async () => {
      const response = await ProfileAPI.checkProfileSectionVisibility(userId, section);
      return response.data;
    },
  });
} 