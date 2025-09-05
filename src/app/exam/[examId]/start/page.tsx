"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    useExamSession,
    useNavigateQuestion,
    useSubmitAnswer,
    useSubmitExam,
} from "@/hooks/use-exam-attempt";
import { AlertCircle, Info } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useExamTitle } from "../../_components/exam-title-context";
import { QuestionNavigation } from "../../_components/question-navigation";
import { QuizCard } from "../../_components/quiz-card";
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

  // Note: We'll use session data for timer instead of separate status call

  // Resolve params
  useEffect(() => {
    params.then((resolvedParams) => {
      setInstanceId(resolvedParams.examId); // This is actually the instance ID from the navigation
    });
  }, [params]);

  // Set exam title when session loads
  useEffect(() => {
    if (examSession?.exam?.title) {
      setExamTitle(examSession.exam.title);
    }
  }, [examSession?.exam?.title, setExamTitle]);

  // Auto-submit when time expires - must be called at top level
  useEffect(() => {
    if (
      examSession?.session?.remainingTimeMinutes !== undefined &&
      examSession.session.remainingTimeMinutes <= 0
    ) {
      submitExamMutation.mutate({ confirmed: true, isForceSubmit: true });
    }
  }, [examSession, submitExamMutation]);

  // Reset question start time when question changes
  useEffect(() => {
    if (examSession?.currentQuestion) {
      setQuestionStartTime(Date.now());
    }
  }, [examSession?.currentQuestion?.questionId]);

  // Initialize current answer when question changes
  useEffect(() => {
    if (examSession?.currentQuestion?.userAnswer) {
      // Extract answer from userAnswer object or use directly
      const userAnswer = examSession.currentQuestion.userAnswer;
      const actualAnswer = typeof userAnswer === "object" && userAnswer !== null && "answer" in userAnswer
        ? userAnswer.answer
        : userAnswer;
      setCurrentAnswer(actualAnswer || "");
    } else {
      setCurrentAnswer("");
    }
  }, [examSession?.currentQuestion?.userAnswer]);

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
          Failed to load exam
        </h3>
        <p className="text-sm text-gray-500 mb-4">
          {sessionError?.message || "Unable to load the exam session"}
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
  };

  // Submit the current answer when navigating or submitting
  const submitCurrentAnswer = () => {
    if (currentQuestion && session && formattedQuestion && currentAnswer) {
      const timeSpent = Math.floor((Date.now() - questionStartTime) / 1000); // Convert to seconds

      // For multiple choice and true/false, convert text back to option ID
      let finalAnswer = currentAnswer;
      if (
        (currentQuestion.questionType === "multiple_choice" ||
          currentQuestion.questionType === "true_false") &&
        formattedQuestion.optionsMap
      ) {
        // Handle multiple choice answers (comma-separated)
        if (currentQuestion.questionType === "multiple_choice" && typeof currentAnswer === 'string' && currentAnswer.includes(',')) {
          // Split comma-separated answers and convert each one
          const answers = currentAnswer.split(',').map(a => a.trim());
          finalAnswer = answers.map(a => formattedQuestion.optionsMap[a] || a).join(',');
        } else {
          // Single answer
          finalAnswer = formattedQuestion.optionsMap[currentAnswer as string] || currentAnswer;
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

    if (isOnLastQuestion) {
      // Show submit dialog (whether all questions are answered or not)
      setShowSubmitDialog(true);
    } else {
      handleNavigation("next");
    }
  };

  // Handle submit confirmation from dialog
  const handleSubmitConfirm = () => {
    setShowSubmitDialog(false);
    handleSubmitExam();
  };

  const isLastQuestion = !navigation?.hasNext;
  const isFirstQuestion = !navigation?.hasPrevious;

  // Convert API question format to component format
  const formattedQuestion = currentQuestion
    ? ({
        id: currentQuestion.questionId,
        type: currentQuestion.questionType,
        question: currentQuestion.questionText,
        options: (() => {
          // Handle object format from API (e.g., {"A": "option text", "B": "option text"})
          if (
            currentQuestion.options &&
            typeof currentQuestion.options === "object" &&
            !Array.isArray(currentQuestion.options) &&
            !("left" in currentQuestion.options) // Not a matching question
          ) {
            return Object.values(
              currentQuestion.options as Record<string, string>
            );
          }
          // Handle array format (e.g., [{id: "a", text: "option text"}])
          if (Array.isArray(currentQuestion.options)) {
            return currentQuestion.options.map((opt: any) => opt.text);
          }
          return [];
        })(),
        optionsMap: (() => {
          // Handle object format from API (e.g., {"A": "option text", "B": "option text"})
          if (
            currentQuestion.options &&
            typeof currentQuestion.options === "object" &&
            !Array.isArray(currentQuestion.options) &&
            !("left" in currentQuestion.options) // Not a matching question
          ) {
            // For object format, map option text back to option key (A, B, C, D)
            return Object.entries(
              currentQuestion.options as Record<string, string>
            ).reduce((acc, [key, value]) => {
              acc[value] = key;
              return acc;
            }, {} as Record<string, string>);
          }
          // Handle array format (e.g., [{id: "a", text: "option text"}])
          if (Array.isArray(currentQuestion.options)) {
            return currentQuestion.options.reduce(
              (acc: Record<string, string>, opt: any) => {
                acc[opt.text] = opt.id;
                return acc;
              },
              {}
            );
          }
          return {};
        })(),
        isAnswered: !!currentQuestion.userAnswer,
        marks: currentQuestion.points,
        // Convert answer from ID back to text for display (for multiple choice and true/false)
        // Handle both direct userAnswer and object userAnswer structure
        answer: (() => {
          const userAnswer = currentQuestion.userAnswer;

          // If userAnswer is an object with {answer, timeSpent, submittedAt}, extract the answer
          const actualAnswer =
            typeof userAnswer === "object" &&
            userAnswer !== null &&
            "answer" in userAnswer
              ? userAnswer.answer
              : userAnswer;

          // For multiple choice and true/false, convert ID back to text for display
          if (
            (currentQuestion.questionType === "multiple_choice" ||
              currentQuestion.questionType === "true_false") &&
            actualAnswer &&
            currentQuestion.options
          ) {
            // Handle object format from API (e.g., {"A": "option text", "B": "option text"})
            if (
              typeof currentQuestion.options === "object" &&
              !Array.isArray(currentQuestion.options) &&
              !("left" in currentQuestion.options) // Not a matching question
            ) {
              const optionsObj = currentQuestion.options as Record<
                string,
                string
              >;
              
              // Handle comma-separated answers for multiple choice
              if (currentQuestion.questionType === "multiple_choice" && typeof actualAnswer === 'string' && actualAnswer.includes(',')) {
                const answers = actualAnswer.split(',').map(a => a.trim());
                return answers.map(a => optionsObj[a] || a).join(',');
              } else {
                // Single answer
                return optionsObj[actualAnswer as string] || actualAnswer;
              }
            }
            // Handle array format (e.g., [{id: "a", text: "option text"}])
            if (Array.isArray(currentQuestion.options)) {
              if (currentQuestion.questionType === "multiple_choice" && typeof actualAnswer === 'string' && actualAnswer.includes(',')) {
                const answers = actualAnswer.split(',').map(a => a.trim());
                return answers.map(a => 
                  currentQuestion.options?.find((opt: any) => opt.id === a)?.text || a
                ).join(',');
              } else {
                return (
                  currentQuestion.options?.find(
                    (opt: any) => opt.id === actualAnswer
                  )?.text || actualAnswer
                );
              }
            }
          }

          return actualAnswer;
        })(),
        maxLength: 500, // Default max length
        placeholder: "Enter your answer...",
      } as any)
    : null;

  // Create a mock questions array for navigation (since API doesn't provide all questions)
  const formattedQuestions = Array.from(
    { length: session.totalQuestions },
    (_, index) => ({
      id: `question-${index + 1}`,
      type: "multiple_choice" as const,
      question: `Question ${index + 1}`,
      options: [],
      isAnswered: answeredQuestions.has(index + 1), // Check if this specific question number has been answered
      marks: 1,
      answer: null,
      maxLength: 500,
      placeholder: "Enter your answer...",
    })
  ) as any[];

  return (
    <div className="relative">
      <div className="grid grid-cols-12 gap-4 my-5 items-stretch max-w-8xl mx-auto h-[calc(100vh-120px)]">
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
            onPrevious={() => handleNavigation("previous")}
            onFlag={() => {
              /* TODO: Implement flag functionality */
            }}
            onAnswer={handleAnswer}
            disablePrevious={isFirstQuestion}
            disableNext={
              navigateQuestionMutation.isPending || submitExamMutation.isPending
            }
            isLastQuestion={isLastQuestion}
            questionNumber={currentIndex + 1}
            isSubmitting={submitAnswerMutation.isPending}
            answeredQuestions={session?.answeredQuestions || 0}
            totalQuestions={session?.totalQuestions || 0}
          />
        )}

        <div className="col-span-3">
          <QuestionNavigation
            questions={formattedQuestions}
            currentIndex={currentIndex}
            onQuestionSelect={(index) => handleNavigation("goto", index)}
            timeRemaining={
              session?.remainingTimeMinutes
                ? Math.floor(session.remainingTimeMinutes * 60)
                : undefined
            }
            onTimeExpired={() =>
              submitExamMutation.mutate({
                confirmed: true,
                isForceSubmit: true,
              })
            }
          />
        </div>
      </div>

      {/* Submit Exam Confirmation Dialog */}
      <SubmitExamDialog
        open={showSubmitDialog}
        onOpenChange={setShowSubmitDialog}
        onConfirm={handleSubmitConfirm}
        answeredQuestions={session?.answeredQuestions || 0}
        totalQuestions={session?.totalQuestions || 0}
        isLoading={submitExamMutation.isPending}
      />
    </div>
  );
}
