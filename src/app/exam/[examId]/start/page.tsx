"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    useExamSession,
    useNavigateQuestion,
    useSubmitAnswer,
    useSubmitExam,
} from "@/hooks/use-exam-attempt";
import {
    useExamState,
    useIsReviewMode,
    useMarkedForReviewCount,
    useMarkedForReviewQuestions
} from "@/hooks/use-exam-state";
import { AvailableExamsApiService } from "@/services/available-exams-api";
import { AlertCircle, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useExamTitle } from "../../_components/exam-title-context";
import { QuestionNavigation } from "../../_components/question-navigation";
import { QuizCard } from "../../_components/quiz-card";
import { ReviewMarkedDialog } from "../../_components/review-marked-dialog";
import { SubmitExamDialog } from "../../_components/submit-exam-dialog";

interface ExamPageProps {
  params: Promise<{ examId: string }>;
}

export default function StartExamPage({ params }: ExamPageProps) {
  const router = useRouter();
  const { setExamTitle } = useExamTitle();
  const [instanceId, setInstanceId] = useState<string>("");
  const [questionStartTime, setQuestionStartTime] = useState<number>(
    Date.now()
  );
  const [answeredQuestions, setAnsweredQuestions] = useState<Set<number>>(
    new Set()
  );
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showReviewDialog, setShowReviewDialog] = useState(false);
  const [isAssessment, setIsAssessment] = useState(false);

  // Exam state hooks
  const { markQuestionForReview, setReviewMode, setQuestions } = useExamState();
  const isReviewMode = useIsReviewMode();
  const markedForReviewCount = useMarkedForReviewCount();
  const allQuestions = useMarkedForReviewQuestions(); // This now returns all questions
  
  // Memoized filtered questions to avoid infinite loops
  const markedForReviewQuestions = useMemo(() => 
    allQuestions.filter(q => q.isMarkedForReview), 
    [allQuestions]
  );
  const [currentAnswer, setCurrentAnswer] = useState<string | File[]>("");

  // All hooks must be called at the top level, before any early returns
  const {
    data: examSession,
    isLoading,
    error: sessionError,
    refetch,
  } = useExamSession(instanceId);

  const submitAnswerMutation = useSubmitAnswer(instanceId);
  const navigateQuestionMutation = useNavigateQuestion(instanceId);
  const submitExamMutation = useSubmitExam(instanceId);

  // Ensure we only auto-submit once when time expires (prevents repeated submit API calls)
  const hasTriggeredTimeExpirySubmit = useRef(false);
  const sessionLoadedAt = useRef<number | null>(null);

  // Stable callback for timer expiry - must be before any early return (Rules of Hooks)
  const handleTimerExpired = useCallback(() => {
    submitExamMutation.mutate({ confirmed: true, isForceSubmit: true });
  }, []);

  // Note: We'll use session data for timer instead of separate status call

  // Resolve params
  useEffect(() => {
    params.then((resolvedParams) => {
      setInstanceId(resolvedParams.examId); // This is actually the instance ID from the navigation
    });
  }, [params]);

  // Set exam title when session loads and check if it's an assessment
  useEffect(() => {
    if (examSession?.exam?.title) {
      setExamTitle(examSession.exam.title);
    }
    
    // Check if it's a pre/post assessment
    const examCategory = examSession?.exam?.examCategory;
    if (examCategory === "pre_assessment" || examCategory === "post_assessment") {
      setIsAssessment(true);
    } else if (examCategory) {
      setIsAssessment(false);
    } else if (examSession?.exam?.examId) {
      // If examCategory is not available, fetch exam details to check
      AvailableExamsApiService.getExamById(examSession.exam.examId)
        .then((examDetails) => {
          const isPreAssess = examDetails.examCategory === "pre_assessment";
          const isPostAssess = examDetails.examCategory === "post_assessment";
          setIsAssessment(isPreAssess || isPostAssess);
        })
        .catch((error) => {
          console.error("Error fetching exam details:", error);
          setIsAssessment(false);
        });
    }
  }, [examSession?.exam?.title, examSession?.exam?.examCategory, examSession?.exam?.examId, setExamTitle]);

  // Track when we first got a session with a question (for grace period on short exams)
  useEffect(() => {
    if (examSession?.session && examSession?.currentQuestion && sessionLoadedAt.current === null) {
      sessionLoadedAt.current = Date.now();
    }
  }, [examSession?.session, examSession?.currentQuestion]);

  // Auto-submit when time expires - only once, after first question has loaded, with grace period
  // (Fixes: 1-min exams failing to show questions and repeatedly calling submit API)
  useEffect(() => {
    if (!examSession?.session || !examSession?.currentQuestion) return;
    const remaining = examSession.session.remainingTimeMinutes;
    if (remaining === undefined || remaining > 0) return;
    if (hasTriggeredTimeExpirySubmit.current) return;
    // Grace period: don't auto-submit in the first 3s after session load (handles backend returning 0 for very short exams)
    const loadedAt = sessionLoadedAt.current;
    if (loadedAt != null && remaining >= 0) {
      const elapsed = Date.now() - loadedAt;
      if (elapsed < 3000) return; // Allow at least 3s to show the first question
    }
    hasTriggeredTimeExpirySubmit.current = true;
    submitExamMutation.mutate({ confirmed: true, isForceSubmit: true });
  }, [examSession?.session?.remainingTimeMinutes, examSession?.currentQuestion, examSession?.session]);

  // Reset question start time when question changes
  useEffect(() => {
    if (examSession?.currentQuestion) {
      setQuestionStartTime(Date.now());
    }
  }, [examSession?.currentQuestion?.questionId]);

  // Initialize current answer when question changes
  useEffect(() => {
    console.log("Question changed - ID:", examSession?.currentQuestion?.questionId, "UserAnswer:", examSession?.currentQuestion?.userAnswer);
    if (examSession?.currentQuestion?.userAnswer) {
      // Extract answer from userAnswer object or use directly
      const userAnswer = examSession.currentQuestion.userAnswer;
      const actualAnswer = typeof userAnswer === "object" && userAnswer !== null && "answer" in userAnswer
        ? userAnswer.answer
        : userAnswer;
      // For multiple choice, the API returns keys (A, B, C, D) - keep them as-is
      // The component will handle conversion for display
      console.log("Setting current answer to:", actualAnswer);
      setCurrentAnswer(actualAnswer || "");
    } else {
      console.log("No user answer, clearing current answer");
      setCurrentAnswer("");
    }
  }, [examSession?.currentQuestion?.questionId, examSession?.currentQuestion?.userAnswer]);

  // Initialize answered questions based on current question's userAnswer status
  useEffect(() => {
    if (
      examSession?.currentQuestion?.userAnswer &&
      examSession?.session?.currentQuestionIndex
    ) {
      setAnsweredQuestions((prev) =>
        new Set(prev).add(examSession.session.currentQuestionIndex)
      );
    }
  }, [
    examSession?.currentQuestion?.questionId,
    examSession?.currentQuestion?.userAnswer,
    examSession?.session?.currentQuestionIndex,
  ]);

  // Initialize questions in Zustand store when exam session loads
  useEffect(() => {
    if (examSession?.session?.totalQuestions) {
      // Only set questions if they haven't been set yet (to avoid overwriting marked state)
      if (allQuestions.length === 0) {
        const questions = Array.from(
          { length: examSession.session.totalQuestions },
          (_, index) => ({
            id: `question-${index + 1}`,
            type: "multiple_choice" as const,
            question: `Question ${index + 1}`,
            options: [],
            isAnswered: false,
            isMarkedForReview: false,
            marks: 1,
            answer: undefined,
            maxLength: 500,
            placeholder: "Enter your answer...",
          })
        );
        
        setQuestions(questions);
      }
    }
  }, [examSession?.session?.totalQuestions, setQuestions, allQuestions.length]);

  // Convert API question format to component format - MOVED BEFORE EARLY RETURNS
  const formattedQuestion = useMemo(() => {
    if (!examSession?.currentQuestion || !examSession?.session) return null;

    const currentQ = examSession.currentQuestion;
    const sess = examSession.session;

    // Map API question to our store's question ID format
    const questionId = `question-${sess.currentQuestionIndex}`;
    // Find the corresponding question in local state to get isMarkedForReview
    const localQuestion = allQuestions.find(q => q.id === questionId);

    return {
      id: currentQ.questionId,
      type: currentQ.questionType,
      question: currentQ.questionText,
      options: (() => {
        // Handle object format from API (e.g., {"A": "option text", "B": "option text"})
        if (
          currentQ.options &&
          typeof currentQ.options === "object" &&
          !Array.isArray(currentQ.options) &&
          !("left" in currentQ.options) // Not a matching question
        ) {
          return Object.values(
            currentQ.options as Record<string, string>
          );
        }
        // Handle array format (e.g., [{id: "a", text: "option text"}])
        if (Array.isArray(currentQ.options)) {
          return currentQ.options.map((opt: any) => opt.text);
        }
        return [];
      })(),
      optionKeys: (() => {
        // Handle object format from API (e.g., {"A": "option text", "B": "option text"})
        if (
          currentQ.options &&
          typeof currentQ.options === "object" &&
          !Array.isArray(currentQ.options) &&
          !("left" in currentQ.options) // Not a matching question
        ) {
          return Object.keys(currentQ.options as Record<string, string>);
        }
        // Handle array format (e.g., [{id: "a", text: "option text"}])
        if (Array.isArray(currentQ.options)) {
          return currentQ.options.map((opt: any) => opt.id);
        }
        return [];
      })(),
      optionsMap: (() => {
        // Handle object format from API (e.g., {"A": "option text", "B": "option text"})
        if (
          currentQ.options &&
          typeof currentQ.options === "object" &&
          !Array.isArray(currentQ.options) &&
          !("left" in currentQ.options) // Not a matching question
        ) {
          // Create a map from option key to option value
          // This is used for converting answers back to keys
          const optionsObj = currentQ.options as Record<string, string>;
          const keys = Object.keys(optionsObj);
          const values = Object.values(optionsObj);
          
          // Create reverse map: value -> key, but handle duplicates by using index
          // Since we can't have duplicate keys in a map, we'll create a map that uses
          // the combination of value and index to get the key
          return keys.reduce((acc, key, index) => {
            // Use a unique identifier: value + index
            const uniqueId = `${values[index]}_${index}`;
            acc[uniqueId] = key;
            // Also map the value directly for backward compatibility
            // But prioritize the first occurrence
            if (!acc[values[index]]) {
              acc[values[index]] = key;
            }
            return acc;
          }, {} as Record<string, string>);
        }
        // Handle array format (e.g., [{id: "a", text: "option text"}])
        if (Array.isArray(currentQ.options)) {
          return currentQ.options.reduce(
            (acc: Record<string, string>, opt: any) => {
              acc[opt.text] = opt.id;
              return acc;
            },
            {}
          );
        }
        return {};
      })(),
      isAnswered: !!currentQ.userAnswer,
      isMarkedForReview: localQuestion?.isMarkedForReview || false,
      marks: currentQ.points,
      // Use currentAnswer state if available, otherwise convert from API
      // For multiple choice, we keep the answer as keys (A, B, C, D) for proper tracking
      answer: currentAnswer || (() => {
        const userAnswer = currentQ.userAnswer;

        // If userAnswer is an object with {answer, timeSpent, submittedAt}, extract the answer
        const actualAnswer =
          typeof userAnswer === "object" &&
          userAnswer !== null &&
          "answer" in userAnswer
            ? userAnswer.answer
            : userAnswer;

        // For multiple choice and true/false, the API returns keys (A, B, C, D)
        // We keep them as keys for proper tracking (the component will handle display)
        if (
          (currentQ.questionType === "multiple_choice" ||
            currentQ.questionType === "true_false") &&
          actualAnswer
        ) {
          // Return the answer as-is (should be keys like "A", "B", "C", "D")
          // The MultipleChoiceQuestion component will convert to values for display
          return actualAnswer;
        }

        return actualAnswer;
      })(),
      maxLength: 500, // Default max length
      placeholder: "Enter your answer...",
    } as any;
  }, [examSession?.currentQuestion, examSession?.session, allQuestions, currentAnswer]);

  // Create a mock questions array for navigation - MOVED BEFORE EARLY RETURNS
  const formattedQuestions = useMemo(() => {
    if (!examSession?.session?.totalQuestions) return [];
    
    return Array.from(
      { length: examSession.session.totalQuestions },
      (_, index) => {
        const questionId = `question-${index + 1}`;
        const localQuestion = allQuestions.find(q => q.id === questionId);
        
        return {
          id: questionId,
          type: "multiple_choice" as const,
          question: `Question ${index + 1}`,
          options: [],
          isAnswered: answeredQuestions.has(index + 1),
          isMarkedForReview: localQuestion?.isMarkedForReview || false,
          marks: 1,
          answer: undefined,
          maxLength: 500,
          placeholder: "Enter your answer...",
        };
      }
    ) as any[];
  }, [examSession?.session?.totalQuestions, allQuestions, answeredQuestions]);

  // Calculate answered marked questions for progress - MOVED AFTER formattedQuestions
  const answeredMarkedQuestions = useMemo(() => {
    return markedForReviewQuestions.filter((q) => {
      // Find the original index in the full questions array
      const originalIndex = formattedQuestions.findIndex(fq => fq.id === q.id);
      return answeredQuestions.has(originalIndex + 1);
    }).length;
  }, [markedForReviewQuestions, formattedQuestions, answeredQuestions]);

  if (!instanceId) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Initializing exam...</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="grid grid-cols-12 gap-4 my-5 items-stretch max-w-8xl mx-auto h-[calc(100vh-120px)]">
        <div className="space-y-4">
          <Skeleton className="h-8 w-32" />
          <div className="space-y-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-full" />
            ))}
          </div>
        </div>
        <div className="col-span-5 space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-64 w-full" />
          <div className="flex justify-between">
            <Skeleton className="h-10 w-20" />
            <Skeleton className="h-10 w-20" />
          </div>
        </div>
      </div>
    );
  }

  if (sessionError || !examSession) {
    return (
      <div className="flex flex-col items-center justify-center h-64 max-w-md mx-auto text-center">
        <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Failed to load {isAssessment ? "assessment" : "exam"}
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          {sessionError?.message || `Unable to load the ${isAssessment ? "assessment" : "exam"} session`}
        </p>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => router.back()}>
            Go Back
          </Button>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </div>
    );
  }

  const {
    instanceId: sessionInstanceId,
    exam,
    currentQuestion,
    session,
    navigation,
  } = examSession;
  const currentIndex = session.currentQuestionIndex - 1; // API returns 1-based, we need 0-based

  // Handle answer changes (store locally, don't submit immediately)
  const handleAnswer = (answer: any) => {
    console.log("Answer changed locally:", answer);
    setCurrentAnswer(answer);
    
    // Mark question as answered when user selects an answer
    if (session?.currentQuestionIndex && answer) {
      setAnsweredQuestions((prev) =>
        new Set(prev).add(session.currentQuestionIndex)
      );
    }
  };

  // Submit the current answer when navigating or submitting
  const submitCurrentAnswer = () => {
    if (currentQuestion && session && formattedQuestion && currentAnswer) {
      const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000); // Convert to seconds

      let finalAnswer = currentAnswer;
      
      // Handle true/false questions separately - send "true" or "false" (lowercase)
      if (currentQuestion.questionType === "true_false") {
        const answerStr = String(currentAnswer).trim();
        // Convert "True"/"False" to lowercase "true"/"false"
        if (answerStr.toLowerCase() === "true" || answerStr === "True") {
          finalAnswer = "true";
        } else if (answerStr.toLowerCase() === "false" || answerStr === "False") {
          finalAnswer = "false";
        } else {
          // Fallback: keep as is if it's already in the correct format
          finalAnswer = answerStr.toLowerCase();
        }
      }
      // For multiple choice, ensure answer is in option key format (A, B, C, D)
      else if (currentQuestion.questionType === "multiple_choice" && formattedQuestion.optionKeys) {
        const optionKeys = formattedQuestion.optionKeys;
        const options = formattedQuestion.options || [];
        
        // Handle multiple choice answers (comma-separated)
        if (typeof currentAnswer === 'string' && currentAnswer.includes(',')) {
          // Split comma-separated answers
          const answers = currentAnswer.split(',').map(a => a.trim());
          // Convert each answer to key if it's not already a key
          finalAnswer = answers.map(a => {
            // If it's already a key, use it
            if (optionKeys.includes(a)) {
              return a;
            }
            // Otherwise, it's a value - find the key by index
            const valueIndex = options.findIndex(opt => opt === a);
            if (valueIndex !== -1 && optionKeys[valueIndex]) {
              return optionKeys[valueIndex];
            }
            return a; // Fallback
          }).join(',');
        } else {
          // Single answer
          const answer = currentAnswer as string;
          // If it's already a key, use it
          if (optionKeys.includes(answer)) {
            finalAnswer = answer;
          } else {
            // Otherwise, it's a value - find the key by index
            const valueIndex = options.findIndex(opt => opt === answer);
            if (valueIndex !== -1 && optionKeys[valueIndex]) {
              finalAnswer = optionKeys[valueIndex];
            }
            // Otherwise keep as is (fallback)
          }
        }
      }

      submitAnswerMutation.mutate({
        questionId: currentQuestion.questionId,
        answer: finalAnswer,
        questionIndex: session.currentQuestionIndex,
        timeSpent: timeSpent,
      });

      // Track that this question has been answered
      setAnsweredQuestions((prev) =>
        new Set(prev).add(session.currentQuestionIndex)
      );
    }
  };

  // Handle navigation
  const handleNavigation = (
    direction: "next" | "previous" | "goto",
    questionIndex?: number
  ) => {
    // Submit current answer before navigating
    if (currentAnswer) {
      submitCurrentAnswer();
    }

    let requestBody: any;

    if (direction === "goto" && questionIndex !== undefined) {
      // Go to specific question
      requestBody = {
        direction: "specific",
        questionNumber: questionIndex + 1, // Convert 0-based to 1-based
      };
    } else if (direction === "next") {
      // Go to next question - just direction
      requestBody = { direction: "next" };
    } else if (direction === "previous") {
      // Go to previous question - just direction
      requestBody = { direction: "previous" };
    }

    navigateQuestionMutation.mutate(requestBody);
  };

  // Handle exam submission
  const handleSubmitExam = () => {
    // Submit current answer before submitting exam
    if (currentAnswer) {
      submitCurrentAnswer();
    }
    submitExamMutation.mutate({ confirmed: true, isForceSubmit: false });
  };

  // Handle next or submit based on current question and answered status
  const handleNextOrSubmit = () => {
    const allQuestionsAnswered =
      session.answeredQuestions === session.totalQuestions;
    const isOnLastQuestion = !navigation?.hasNext;

    if (isReviewMode) {
      // In review mode, navigate through marked questions only
      const currentQuestionId = `question-${session.currentQuestionIndex}`;
      const currentMarkedIndex = markedForReviewQuestions.findIndex(
        q => q.id === currentQuestionId
      );
      const isLastMarkedQuestion = currentMarkedIndex === markedForReviewQuestions.length - 1;
      
      if (isLastMarkedQuestion) {
      setShowSubmitDialog(true);
    } else {
        // Navigate to next marked question
        const nextMarkedQuestion = markedForReviewQuestions[currentMarkedIndex + 1];
        const nextMarkedIndex = formattedQuestions.findIndex(
          q => q.id === nextMarkedQuestion.id
        );
        if (nextMarkedIndex !== -1) {
          handleNavigation("goto", nextMarkedIndex);
        }
      }
    } 
    else if (isOnLastQuestion) {
      // If there are questions marked for review and not in review mode, show review dialog
      if (markedForReviewCount > 0) {
        setShowReviewDialog(true);
      } 
      // Otherwise show regular submit dialog
      else {
        setShowSubmitDialog(true);
      }
    } 
    else {
      handleNavigation("next");
    }
  };

  // Handle submit confirmation from dialog
  const handleSubmitConfirm = () => {
    setShowSubmitDialog(false);
    handleSubmitExam();
  };

  // Handle mark for review
  const handleMarkForReview = () => {
    if (currentQuestion && session) {
      // Use the question index to map to our store's question ID format
      const questionId = `question-${session.currentQuestionIndex}`;
      markQuestionForReview(questionId);
    }
  };

  // Handle review marked questions
  const handleReviewMarked = () => {
    setShowReviewDialog(false);
    setReviewMode(true);
    // Navigate to first marked question
    if (markedForReviewQuestions.length > 0) {
      const firstMarkedIndex = formattedQuestions.findIndex(
        q => q.id === markedForReviewQuestions[0].id
      );
      if (firstMarkedIndex !== -1) {
        handleNavigation("goto", firstMarkedIndex);
      }
    }
  };

  // Handle previous navigation in review mode
  const handlePrevious = () => {
    if (isReviewMode) {
      const currentQuestionId = `question-${session.currentQuestionIndex}`;
      const currentMarkedIndex = markedForReviewQuestions.findIndex(
        q => q.id === currentQuestionId
      );
      
      if (currentMarkedIndex > 0) {
        // Navigate to previous marked question
        const prevMarkedQuestion = markedForReviewQuestions[currentMarkedIndex - 1];
        const prevMarkedIndex = formattedQuestions.findIndex(
          q => q.id === prevMarkedQuestion.id
        );
        if (prevMarkedIndex !== -1) {
          handleNavigation("goto", prevMarkedIndex);
        }
      }
    } else {
      handleNavigation("previous");
    }
  };

  // Handle direct submit from review dialog
  const handleDirectSubmit = () => {
    setShowReviewDialog(false);
    handleSubmitExam();
  };

  // Handle submit confirmation from review dialog
  const handleReviewSubmitConfirm = () => {
    setShowSubmitDialog(false);
    handleSubmitExam();
  };

  const isLastQuestion = !navigation?.hasNext;
  const isFirstQuestion = !navigation?.hasPrevious;

  return (
    <div className="relative">
      <div className={`grid grid-cols-12 gap-4 my-5 items-stretch max-w-8xl mx-auto h-[calc(100vh-120px)] ${isAssessment ? 'grid-cols-9' : ''}`}>
        <div className="border p-4 col-span-3 rounded-xl self-start flex items-start gap-2">
          <div className="size-5 text-primary">
            <Info className="size-5 mt-1" />
          </div>
          <div className="space-y-1">
            <p className="text-lg font-semibold">Instructions</p>
            <p className="text-sm text-muted-foreground">{exam.instructions}</p>
          </div>
        </div>
        {formattedQuestion && (
          <QuizCard
            question={formattedQuestion}
            onNext={handleNextOrSubmit}
            onPrevious={handlePrevious}
            onFlag={() => {
              /* TODO: Implement flag functionality */
            }}
            onMarkForReview={handleMarkForReview}
            onAnswer={handleAnswer}
            disablePrevious={isReviewMode ? 
              (() => {
                const currentQuestionId = `question-${session.currentQuestionIndex}`;
                const currentMarkedIndex = markedForReviewQuestions.findIndex(q => q.id === currentQuestionId);
                return currentMarkedIndex === 0; // Disable if first marked question
              })()
              : isFirstQuestion
            }
            disableNext={
              navigateQuestionMutation.isPending || submitExamMutation.isPending
            }
            isLastQuestion={isReviewMode ? 
              (() => {
                const currentQuestionId = `question-${session.currentQuestionIndex}`;
                const currentMarkedIndex = markedForReviewQuestions.findIndex(q => q.id === currentQuestionId);
                return currentMarkedIndex === markedForReviewQuestions.length - 1;
              })()
              : isLastQuestion
            }
            questionNumber={currentIndex + 1}
            isSubmitting={submitAnswerMutation.isPending}
            answeredQuestions={answeredQuestions.size || session?.answeredQuestions || 0}
            totalQuestions={session?.totalQuestions || 0}
            isReviewMode={isReviewMode}
            markedQuestionsCount={markedForReviewCount}
            answeredMarkedQuestions={answeredMarkedQuestions}
          />
        )}

        {!isAssessment && (
          <div className="col-span-3">
            <QuestionNavigation
              questions={formattedQuestions}
              currentIndex={currentIndex}
              onQuestionSelect={(index) => {
                // In review mode, the navigation component only shows marked questions
                // so the index passed here is already correct for navigation
                handleNavigation("goto", index);
              }}
              timeRemaining={(() => {
                const rawSeconds =
                  session?.remainingTimeMinutes != null
                    ? Math.floor(session.remainingTimeMinutes * 60)
                    : 0;
                // Ensure 1-min exams show at least 5s so question + timer are visible (avoids 0 on load)
                return rawSeconds >= 10 ? rawSeconds : Math.max(rawSeconds, 5);
              })()}
              onTimeExpired={handleTimerExpired}
              isReviewMode={isReviewMode}
              hideTimer={isAssessment}
            />
          </div>
        )}
      </div>

      {/* Submit Exam Confirmation Dialog */}
      <SubmitExamDialog
        open={showSubmitDialog}
        onOpenChange={setShowSubmitDialog}
        onConfirm={handleSubmitConfirm}
        answeredQuestions={answeredQuestions.size || session?.answeredQuestions || 0}
        totalQuestions={session?.totalQuestions || 0}
        isLoading={submitExamMutation.isPending}
        isAssessment={isAssessment}
      />

      {/* Review Marked Questions Dialog */}
      <ReviewMarkedDialog
        open={showReviewDialog}
        onOpenChange={setShowReviewDialog}
        onReviewMarked={handleReviewMarked}
        onSubmit={handleDirectSubmit}
        markedQuestionsCount={markedForReviewCount}
        isLoading={submitExamMutation.isPending}
      />
    </div>
  );
}
