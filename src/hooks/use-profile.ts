import { ProfileAPI } from "@/services/profile-api";
import {
  AnswerQuestionRequest,
  CreateCareerObjectiveRequest,
  CreateCertificateRequest,
  CreateEmploymentRequest,
  CreateLearningGoalRequest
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
};

// Basic Profile
export function useProfile() {
  return useQuery({
    queryKey: profileQueryKeys.profile(),
    queryFn: ProfileAPI.getProfile,
  });
}

export function useUpdateProfile() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.updateProfile,
    onSuccess: () => {
      // Invalidate and refetch profile data
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.profile() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

// Profile Questions
export function useProfileQuestions() {
  return useQuery({
    queryKey: profileQueryKeys.questions(),
    queryFn: ProfileAPI.getProfileQuestions,
  });
}

export function useUserAnswers() {
  return useQuery({
    queryKey: profileQueryKeys.answers(),
    queryFn: ProfileAPI.getUserAnswers,
  });
}

export function useAnswerQuestion() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.answerQuestion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.answers() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useUpdateAnswer() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ answerId, data }: { answerId: string; data: AnswerQuestionRequest }) =>
      ProfileAPI.updateAnswer(answerId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.answers() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.completion() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

// Career Objectives
export function useCareerObjectives() {
  return useQuery({
    queryKey: profileQueryKeys.careerObjectives(),
    queryFn: ProfileAPI.getCareerObjectives,
  });
}

export function useCreateCareerObjective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.createCareerObjective,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.careerObjectives() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useUpdateCareerObjective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ objectiveId, data }: { objectiveId: string; data: CreateCareerObjectiveRequest }) =>
      ProfileAPI.updateCareerObjective(objectiveId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.careerObjectives() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useDeleteCareerObjective() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteCareerObjective,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.careerObjectives() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

// Learning Goals
export function useLearningGoals() {
  return useQuery({
    queryKey: profileQueryKeys.learningGoals(),
    queryFn: ProfileAPI.getLearningGoals,
  });
}

export function useCreateLearningGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.createLearningGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.learningGoals() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useUpdateLearningGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ goalId, data }: { goalId: string; data: CreateLearningGoalRequest }) =>
      ProfileAPI.updateLearningGoal(goalId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.learningGoals() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useDeleteLearningGoal() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteLearningGoal,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.learningGoals() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

// Employment History
export function useEmploymentHistory() {
  return useQuery({
    queryKey: profileQueryKeys.employmentHistory(),
    queryFn: ProfileAPI.getEmploymentHistory,
  });
}

export function useCreateEmployment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.createEmployment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.employmentHistory() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useUpdateEmployment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ employmentId, data }: { employmentId: string; data: CreateEmploymentRequest }) =>
      ProfileAPI.updateEmployment(employmentId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.employmentHistory() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useDeleteEmployment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteEmployment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.employmentHistory() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

// Certificates
export function useCertificates() {
  return useQuery({
    queryKey: profileQueryKeys.certificates(),
    queryFn: ProfileAPI.getCertificates,
  });
}

export function useCreateCertificate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.createCertificate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.certificates() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useUpdateCertificate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ certificateId, data }: { certificateId: string; data: CreateCertificateRequest }) =>
      ProfileAPI.updateCertificate(certificateId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.certificates() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

export function useDeleteCertificate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ProfileAPI.deleteCertificate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.certificates() });
      queryClient.invalidateQueries({ queryKey: profileQueryKeys.complete() });
    },
  });
}

// Profile Completion
export function useProfileCompletion() {
  return useQuery({
    queryKey: profileQueryKeys.completion(),
    queryFn: ProfileAPI.getProfileCompletion,
  });
}

export function useCompleteProfile() {
  return useQuery({
    queryKey: profileQueryKeys.complete(),
    queryFn: ProfileAPI.getCompleteProfile,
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
  const { data: questions } = useProfileQuestions();
  const { data: answers } = useUserAnswers();

  const requiredQuestions = (questions?.data || []).filter(q => q.isActive && q.isRequired);
  const answeredRequiredQuestions = (answers?.data || []).filter(answer =>
    requiredQuestions.some(q => q.id === answer.questionId)
  );

  const completionPercentage = requiredQuestions.length > 0
    ? Math.round((answeredRequiredQuestions.length / requiredQuestions.length) * 100)
    : 0;

  const missingQuestions = requiredQuestions
    .filter(q => !(answers?.data || []).some(a => a.questionId === q.id))
    .map(q => q.questionText);

  return {
    completionPercentage,
    totalRequiredQuestions: requiredQuestions.length,
    answeredRequiredQuestions: answeredRequiredQuestions.length,
    missingQuestions,
    isComplete: completionPercentage === 100
  };
} 