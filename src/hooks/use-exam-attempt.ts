import {
  ExamAttemptApiService,
  ExamResults,
  ExamSession,
  NavigateRequest,
  StartExamRequest,
  SubmitAnswerRequest,
  SubmitExamRequest,
} from "@/services/exam-attempt-api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

// Hook for starting an exam
export const useStartExam = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation<ExamSession, Error, StartExamRequest>({
    mutationFn: ExamAttemptApiService.startExam,
    onSuccess: (data) => {
      toast.success("Exam started successfully!", {
        description: "Good luck with your exam!",
      });

      // Navigate to exam page
      router.push(`/exam/${data.instanceId}/start`);

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
    },
    onError: (error) => {
      console.error("Failed to start exam:", error);
      toast.error("Failed to start exam", {
        description: error.message || "Please try again or contact support.",
      });
    },
  });
};

// Hook for getting exam session
export const useExamSession = (instanceId: string) => {
  return useQuery<ExamSession, Error>({
    queryKey: ["exam-session", instanceId],
    queryFn: () => ExamAttemptApiService.getExamSession(instanceId),
    enabled: !!instanceId,
    refetchInterval: 30000, // Refetch every 30 seconds to keep session updated
    staleTime: 0, // Always consider data stale
    retry: (failureCount, error: any) => {
      // Don't retry on 4xx errors
      if (error?.response?.status >= 400 && error?.response?.status < 500) {
        return false;
      }
      return failureCount < 3;
    },
  });
};

// Hook for submitting answers
export const useSubmitAnswer = (instanceId: string) => {
  const queryClient = useQueryClient();

  return useMutation<{ success: boolean }, Error, SubmitAnswerRequest>({
    mutationFn: (request) =>
      ExamAttemptApiService.submitAnswer(instanceId, request),
    onSuccess: () => {
      // Invalidate exam session to get updated data with the saved answer
      queryClient.invalidateQueries({ queryKey: ["exam-session", instanceId] });

      // Also refetch to ensure we get the latest state
      queryClient.refetchQueries({ queryKey: ["exam-session", instanceId] });
    },
    onError: (error) => {
      console.error("Failed to submit answer:", error);
      toast.error("Failed to save answer", {
        description: "Your answer may not have been saved. Please try again.",
      });
    },
  });
};

// Hook for navigating questions
export const useNavigateQuestion = (instanceId: string) => {
  const queryClient = useQueryClient();

  return useMutation<ExamSession, Error, NavigateRequest>({
    mutationFn: (request) =>
      ExamAttemptApiService.navigateQuestion(instanceId, request),
    onSuccess: (data) => {
      // Update the exam session cache with new data
      queryClient.setQueryData(["exam-session", instanceId], data);
    },
    onError: (error) => {
      console.error("Failed to navigate:", error);
      toast.error("Navigation failed", {
        description: "Please try again.",
      });
    },
  });
};

// Hook for submitting exam
export const useSubmitExam = (instanceId: string) => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation<ExamResults, Error, SubmitExamRequest>({
    mutationFn: (request) =>
      ExamAttemptApiService.submitExam(instanceId, request),
    onSuccess: async (data, variables, context) => {
      // Get exam session to check if it's a pre-assessment
      const examSession = queryClient.getQueryData<ExamSession>([
        "exam-session",
        instanceId,
      ]);
      
      const isPreAssessment =
        examSession?.exam?.examCategory === "pre_assessment" ||
        data.exam?.examCategory === "pre_assessment";
      
      const isPostAssessment =
        examSession?.exam?.examCategory === "post_assessment" ||
        data.exam?.examCategory === "post_assessment";

      if (isPreAssessment) {
        // Get course ID from exam results (it has course object)
        const courseId = data.course?.courseId;
        
        toast.success("Pre-Assessment Completed!", {
          description: "Course content is now unlocked. Redirecting to course...",
        });

        // Invalidate pre-assessment status and course outline
        if (courseId) {
          queryClient.invalidateQueries({
            queryKey: ["pre-assessment-status", courseId],
          });
          queryClient.invalidateQueries({
            queryKey: ["course-outline", courseId],
          });
          queryClient.invalidateQueries({
            queryKey: ["course", courseId],
          });
        }

        // Navigate back to course content page
        if (courseId) {
          router.push(`/course-content/${courseId}`);
        } else {
          router.push("/courses");
        }
      } else if (isPostAssessment) {
        // Get course ID from exam results (it has course object)
        const courseId = data.course?.courseId;
        
        toast.success("Post-Assessment Completed!", {
          description: "Course completion is now available. Redirecting to course...",
        });

        // Invalidate post-assessment status, course outline, and progress
        if (courseId) {
          queryClient.invalidateQueries({
            queryKey: ["post-assessment-status", courseId],
          });
          queryClient.invalidateQueries({
            queryKey: ["course-outline", courseId],
          });
          queryClient.invalidateQueries({
            queryKey: ["course", courseId],
          });
          queryClient.invalidateQueries({
            queryKey: ["unified-progress", courseId], // Invalidate progress to update completion status
          });
          queryClient.invalidateQueries({
            queryKey: ["course-progress", courseId],
          });
        }

        // Navigate back to course content page
        if (courseId) {
          router.push(`/course-content/${courseId}`);
        } else {
          router.push("/courses"); // Fallback if courseId is missing
        }
      } else {
        toast.success("Exam submitted successfully!", {
          description: `You scored ${data.result.percentage}%`,
        });

        // Navigate to results page for regular exams
        router.push(`/exam/${instanceId}/result`);
      }

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
      queryClient.invalidateQueries({ queryKey: ["exam-session", instanceId] });
    },
    onError: (error) => {
      console.error("Failed to submit exam:", error);
      toast.error("Failed to submit exam", {
        description: error.message || "Please try again.",
      });
    },
  });
};

// Hook for getting exam results
export const useExamResults = (instanceId: string) => {
  return useQuery<ExamResults, Error>({
    queryKey: ["exam-results", instanceId],
    queryFn: () => ExamAttemptApiService.getExamResults(instanceId),
    enabled: !!instanceId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};

// Hook for checking exam status (useful for timer)
export const useExamStatus = (instanceId: string, enabled: boolean = true) => {
  return useQuery<{ status: string; timeRemaining: number }, Error>({
    queryKey: ["exam-status", instanceId],
    queryFn: () => ExamAttemptApiService.checkExamStatus(instanceId),
    enabled: !!instanceId && enabled,
    refetchInterval: 1000, // Check every second for timer
    staleTime: 0,
  });
};
