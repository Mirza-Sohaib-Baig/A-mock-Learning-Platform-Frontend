import { useRouter } from "next/navigation";
import { useCallback, useMemo } from "react";
import {
  useCurrentQuestionIndex,
  useExamState,
  useQuestions,
} from "./use-exam-state";

export const useExamNavigation = () => {
  const router = useRouter();
  const { setCurrentQuestion, answerQuestion, flagQuestion, completeExam } = useExamState();
  const questions = useQuestions();
  const currentQuestionIndex = useCurrentQuestionIndex();

  // Memoized current question
  const currentQuestion = useMemo(() => {
    return questions[currentQuestionIndex] || null;
  }, [questions, currentQuestionIndex]);

  // Navigation handlers
  const goToNext = useCallback(() => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestion(currentQuestionIndex + 1);
      return true;
    }
    return false;
  }, [currentQuestionIndex, questions.length, setCurrentQuestion]);

  const goToPrevious = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestion(currentQuestionIndex - 1);
      return true;
    }
    return false;
  }, [currentQuestionIndex, setCurrentQuestion]);

  const goToQuestion = useCallback(
    (index: number) => {
      if (index >= 0 && index < questions.length) {
        setCurrentQuestion(index);
        return true;
      }
      return false;
    },
    [questions.length, setCurrentQuestion],
  );

  const goToFirst = useCallback(() => {
    if (questions.length > 0) {
      setCurrentQuestion(0);
      return true;
    }
    return false;
  }, [questions.length, setCurrentQuestion]);

  const goToLast = useCallback(() => {
    if (questions.length > 0) {
      setCurrentQuestion(questions.length - 1);
      return true;
    }
    return false;
  }, [questions.length, setCurrentQuestion]);

  // Submit exam and redirect to result page
  const submitExam = useCallback(() => {
    // Check if all questions are answered
    const unansweredQuestions = questions.filter(q => !q.isAnswered);

    if (unansweredQuestions.length > 0) {
      const confirmSubmit = window.confirm(
        `You have ${unansweredQuestions.length} unanswered question(s). Are you sure you want to submit the exam?`
      );

      if (!confirmSubmit) {
        return;
      }
    }

    // Mark exam as completed
    completeExam();

    // Get current exam ID from URL or state
    const examId = window.location.pathname.split('/')[2]; // Extract examId from /exam/[examId]

    // Redirect to result page
    if (examId) {
      router.push(`/exam/${examId}/result`);
    }
  }, [completeExam, router, questions]);

  // Answer handling - now supports both string and File[] types
  const handleAnswer = useCallback(
    (answer: string | File[]) => {
      if (currentQuestion) {
        answerQuestion(currentQuestion.id, answer);
      }
    },
    [currentQuestion, answerQuestion],
  );

  const handleFlag = useCallback(() => {
    if (currentQuestion) {
      flagQuestion(currentQuestion.id);
    }
  }, [currentQuestion, flagQuestion]);

  // Computed values
  const isFirstQuestion = useMemo(
    () => currentQuestionIndex === 0,
    [currentQuestionIndex],
  );
  const isLastQuestion = useMemo(
    () => currentQuestionIndex === questions.length - 1,
    [currentQuestionIndex, questions.length],
  );
  const canGoNext = useMemo(
    () => currentQuestion?.answer && !isLastQuestion,
    [currentQuestion?.answer, isLastQuestion],
  );
  const canGoPrevious = useMemo(() => !isFirstQuestion, [isFirstQuestion]);
  const totalQuestions = useMemo(() => questions.length, [questions.length]);
  const answeredCount = useMemo(
    () => questions.filter((q) => q.isAnswered).length,
    [questions],
  );
  const progress = useMemo(() => {
    if (totalQuestions === 0) return 0;
    return (answeredCount / totalQuestions) * 100;
  }, [answeredCount, totalQuestions]);

  return {
    // Current state
    currentQuestion,
    currentQuestionIndex,
    totalQuestions,
    answeredCount,
    progress,

    // Navigation state
    isFirstQuestion,
    isLastQuestion,
    canGoNext,
    canGoPrevious,

    // Navigation actions
    goToNext,
    goToPrevious,
    goToQuestion,
    goToFirst,
    goToLast,

    // Question actions
    handleAnswer,
    handleFlag,
    submitExam,
  };
}; 