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
      
      // Check examCategory from multiple sources
      const examCategoryFromSession = examSession?.exam?.examCategory;
      const examCategoryFromData = data.exam?.examCategory;
      const examCategory = examCategoryFromData || examCategoryFromSession;
      
      // Get examId to fetch exam details if category is missing
      const examId = data.exam?.examId || examSession?.exam?.examId;
      
      // Also check exam title as fallback (assessments often have "Pre-Assessment" or "Post-Assessment" in title)
      const examTitle = data.exam?.title || examSession?.exam?.title || "";
      const titleIsPreAssessment = examTitle.toLowerCase().includes("pre-assessment") || 
                                   examTitle.toLowerCase().includes("pre assessment") ||
                                   examTitle.toLowerCase().includes("preassessment");
      const titleIsPostAssessment = examTitle.toLowerCase().includes("post-assessment") || 
                                    examTitle.toLowerCase().includes("post assessment") ||
                                    examTitle.toLowerCase().includes("postassessment");
      
      // If there's a course object, it's likely an assessment (assessments are always tied to courses)
      // Regular exams might not always have course objects in the response
      const hasCourse = !!data.course?.courseId;
      
      // If category is missing but we have examId, try to fetch it
      let finalExamCategory = examCategory;
      if (!finalExamCategory && examId) {
        try {
          const { AvailableExamsApiService } = await import("@/services/available-exams-api");
          const examDetails = await AvailableExamsApiService.getExamById(examId);
          finalExamCategory = examDetails.examCategory;
          console.log("📋 Fetched exam category from API:", finalExamCategory);
        } catch (error) {
          console.warn("Could not fetch exam details:", error);
        }
      }
      
      // Detection logic: 
      // 1. Check category directly
      // 2. Check title patterns
      // 3. If has course but no category, assume it's an assessment (assessments always have courses)
      //    We'll determine pre/post from the category if available, otherwise treat as assessment
      const isPreAssessment = finalExamCategory === "pre_assessment" || titleIsPreAssessment;
      const isPostAssessment = finalExamCategory === "post_assessment" || titleIsPostAssessment;
      
      // If we have a course but can't determine pre/post, still treat as assessment
      // This handles cases where category is missing from API response
      const isAnyAssessment = isPreAssessment || isPostAssessment || 
                             (hasCourse && !finalExamCategory && !titleIsPreAssessment && !titleIsPostAssessment);
      
      // Debug logging - make it very visible
      console.log("🔍 Assessment detection in submit:", {
        examCategoryFromSession,
        examCategoryFromData,
        examCategory,
        finalExamCategory,
        examTitle,
        titleIsPreAssessment,
        titleIsPostAssessment,
        isPreAssessment,
        isPostAssessment,
        hasCourse,
        examId,
        instanceId,
      });
      
      // If detection is uncertain but we have a course, log a warning
      if (!isPreAssessment && !isPostAssessment && hasCourse && !finalExamCategory) {
        console.warn("⚠️ Assessment might not be detected - has course but no category or title match");
      }

      if (isPreAssessment || isPostAssessment || isAnyAssessment) {
        // Get course ID from exam results (it has course object)
        const courseId = data.course?.courseId;
        const assessmentType = isPreAssessment ? "Pre-Assessment" : 
                              isPostAssessment ? "Post-Assessment" : 
                              "Assessment";
        
        toast.success(`${assessmentType} Completed!`, {
          description: "Your assessment has been completed.",
        });

        // Invalidate assessment status and course outline
        if (courseId) {
          if (isPreAssessment) {
            queryClient.invalidateQueries({
              queryKey: ["pre-assessment-status", courseId],
            });
          } else {
            queryClient.invalidateQueries({
              queryKey: ["post-assessment-status", courseId],
            });
          }
          queryClient.invalidateQueries({
            queryKey: ["course-outline", courseId],
          });
          queryClient.invalidateQueries({
            queryKey: ["course", courseId],
          });
          if (isPostAssessment) {
            queryClient.invalidateQueries({
              queryKey: ["unified-progress", courseId], // Invalidate progress to update completion status
            });
            queryClient.invalidateQueries({
              queryKey: ["course-progress", courseId],
            });
          }
        }

        // Invalidate related queries before redirect
        queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
        queryClient.invalidateQueries({ queryKey: ["exam-session", instanceId] });

        // Navigate to assessment completion page (not exam result page)
        // Use replace to prevent back button from going to exam result page
        console.log("✅ Redirecting to assessment completion page:", `/assessment/${instanceId}/complete`);
        
        // Use both router and window.location to ensure redirect happens
        router.replace(`/assessment/${instanceId}/complete`);
        
        // Fallback: use window.location if router doesn't work immediately
        setTimeout(() => {
          if (window.location.pathname.includes('/exam/') && window.location.pathname.includes('/result')) {
            console.warn("Router redirect didn't work, using window.location as fallback");
            window.location.replace(`/assessment/${instanceId}/complete`);
          }
        }, 100);
        
        return; // Important: return early to prevent code below from executing
      } else {
        // Check if it's a practicum exam
        const isPracticumExam = finalExamCategory === "practicum" || 
                                data.exam?.examCategory === "practicum" ||
                                data.exam?.examType === "practicum";
        
        if (isPracticumExam) {
          toast.success("Practicum exam submitted successfully!", {
            description: "Your submission has been received.",
          });

          // Invalidate related queries
          queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
          queryClient.invalidateQueries({ queryKey: ["exam-session", instanceId] });

          // Redirect to dashboard for practicum exams (skip results page)
          console.log("📝 Redirecting to dashboard (practicum exam):", `/home`);
          router.replace(`/home`);
          
          // Fallback: use window.location if router doesn't work immediately
          setTimeout(() => {
            if (window.location.pathname.includes('/exam/')) {
              console.warn("Router redirect didn't work, using window.location as fallback");
              window.location.replace(`/home`);
            }
          }, 100);
          
          return; // Important: return early to prevent code below from executing
        }
        
        const isRegularExam = data.exam?.examCategory !== "pre_assessment" && 
                              data.exam?.examCategory !== "post_assessment";
        
        if (isRegularExam) {
          toast.success("Exam submitted successfully!", {
            description: `You scored ${data.result.percentage}%`,
          });
        } else {
          toast.success("Assessment submitted successfully!", {
            description: "Your assessment has been completed.",
          });
        }

        // Navigate to results page for regular exams
        console.log("📝 Redirecting to exam result page (regular exam):", `/exam/${instanceId}/result`);
        router.push(`/exam/${instanceId}/result`);
      }

      // Invalidate related queries (only for regular exams, assessments already did this)
      queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
      queryClient.invalidateQueries({ queryKey: ["exam-session", instanceId] });
    },
    onError: (error) => {
      console.error("Failed to submit exam:", error);
      const isAssessment = (error as any)?.examCategory === "pre_assessment" || 
                          (error as any)?.examCategory === "post_assessment";
      toast.error(isAssessment ? "Failed to submit assessment" : "Failed to submit exam", {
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
