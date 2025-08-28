"use client";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  QuizRadioGroup,
  QuizRadioGroupItem,
} from "@/components/ui/quiz-radio-group";
import { SkipForward } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

interface Question {
  id: string;
  question: string;
  options: string[];
  label: string;
}
export interface OnboardingAnswer {
  answer: string;
  question: string;
}

interface OnboardingQuizProps {
  questions: Question[];
  onAnswersChange?: (answers: Record<string, OnboardingAnswer>) => void;
  onSubmit?: (answers: Record<string, OnboardingAnswer>) => void;
  onAnswerSubmit?: (
    questionId: string,
    answer: OnboardingAnswer
  ) => Promise<void>;
}

export function OnboardingQuiz({
  questions,
  onAnswersChange,
  onSubmit,
  onAnswerSubmit,
}: OnboardingQuizProps) {
  const [answers, setAnswers] = useState<Record<string, OnboardingAnswer>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedQuestions, setSubmittedQuestions] = useState<Set<string>>(
    new Set()
  );
  const router = useRouter();
  const currentQuestion = questions[currentIndex];

  // Use optimistic UI - count answered questions for progress, not submitted ones
  const answeredQuestions = Object.keys(answers).length;

  const handleAnswerChange = (
    questionId: string,
    answer: string,
    question: string
  ) => {
    const newAnswers = { ...answers, [questionId]: { answer, question } };
    setAnswers(newAnswers);
    onAnswersChange?.(newAnswers);
  };

  const handleNext = async () => {
    const currentAnswer = answers[currentQuestion.id];

    if (!currentAnswer) return;

    // If this is the last question, complete the quiz
    if (currentIndex === questions.length - 1) {
      if (onAnswerSubmit && !submittedQuestions.has(currentQuestion.id)) {
        setIsSubmitting(true);
        try {
          await onAnswerSubmit(currentQuestion.id, currentAnswer);
          setSubmittedQuestions(
            (prev) => new Set([...prev, currentQuestion.id])
          );
        } catch (error) {
          toast.error("Failed to save answer. Please try again.");
          console.error("Error saving answer:", error);
          setIsSubmitting(false);
          return;
        }
        setIsSubmitting(false);
      }
      return onSubmit?.(answers);
    }

    // Submit current answer if not already submitted or if answer changed
    if (onAnswerSubmit && !submittedQuestions.has(currentQuestion.id)) {
      setIsSubmitting(true);
      try {
        await onAnswerSubmit(currentQuestion.id, currentAnswer);
        setSubmittedQuestions((prev) => new Set([...prev, currentQuestion.id]));
      } catch (error) {
        toast.error("Failed to save answer. Please try again.");
        console.error("Error saving answer:", error);
        setIsSubmitting(false);
        return; // Don't proceed to next question if submission failed
      }
      setIsSubmitting(false);
    }

    // Move to next question
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // Handle updating previously submitted answers
  const handleAnswerUpdate = async (
    questionId: string,
    answer: OnboardingAnswer
  ) => {
    if (onAnswerSubmit && submittedQuestions.has(questionId)) {
      try {
        await onAnswerSubmit(questionId, answer);
        toast.success("Answer updated successfully!");
      } catch (error) {
        toast.error("Failed to update answer. Please try again.");
        console.error("Error updating answer:", error);
      }
    }
  };

  // Check if current answer differs from what was submitted
  const hasAnswerChanged = () => {
    if (!submittedQuestions.has(currentQuestion.id)) return false;
    return answers[currentQuestion.id]?.answer !== undefined;
  };

  // Convert options to the format expected by QuizRadioGroupSimple
  const radioOptions = currentQuestion.options.map((option) => ({
    value: option,
    label: option,
  }));

  return (
    <div className="flex flex-col gap-6 mt-5 h-full">
      <div className="space-y-2">
        <h1 className="text-xl font-semibold text-gray-900">
          {currentQuestion.question}
        </h1>
        <p className="text-sm text-gray-500">{currentQuestion.label}</p>
      </div>
      <div className="flex-1">
        <div className="grid grid-cols-2 gap-2">
          <QuizRadioGroup
            value={answers[currentQuestion.id]?.answer}
            onValueChange={(value) => {
              handleAnswerChange(
                currentQuestion.id,
                value,
                currentQuestion.question
              );

              // If this is a previously submitted question being changed, update it
              if (submittedQuestions.has(currentQuestion.id)) {
                const newAnswer = {
                  answer: value,
                  question: currentQuestion.question,
                };
                handleAnswerUpdate(currentQuestion.id, newAnswer);
              }
            }}
          >
            {radioOptions.map((option) => (
              <QuizRadioGroupItem key={option.value} value={option.value}>
                <span className="font-medium text-xs">{option.label}</span>
              </QuizRadioGroupItem>
            ))}
          </QuizRadioGroup>
        </div>
      </div>
      <footer className="pb-4 space-y-5">
        <Progress
          value={Math.round((answeredQuestions / questions.length) * 100)}
          className="bg-accent"
        />
        <div className="flex justify-between">
          <Button
            className="w-25"
            size="sm"
            variant="outline"
            onClick={handlePrevious}
          >
            Previous
          </Button>
          <div className="flex gap-2">
            <Link href="/home">
              <Button size="sm" variant="ghost">
                <SkipForward />
                <span>Skip for now</span>
              </Button>
            </Link>
            <Button
              className="w-25"
              size="sm"
              variant="default"
              onClick={handleNext}
              disabled={!answers[currentQuestion.id] || isSubmitting}
            >
              {isSubmitting
                ? "Saving..."
                : currentIndex === questions.length - 1
                ? "Complete"
                : "Next"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
