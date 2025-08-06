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
}

export function OnboardingQuiz({
  questions,
  onAnswersChange,
  onSubmit,
}: OnboardingQuizProps) {
  const [answers, setAnswers] = useState<Record<string, OnboardingAnswer>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const router = useRouter();
  const currentQuestion = questions[currentIndex];

  const answeredQuestions = Object.keys(answers).length;

  const handleAnswerChange = (questionId: string, answer: string, question: string) => {
    const newAnswers = { ...answers, [questionId]: { answer, question } };
    setAnswers(newAnswers);
    onAnswersChange?.(newAnswers);
  };

  const handleNext = () => {
    if (currentIndex === questions.length - 1) {
      return onSubmit?.(answers);
    }
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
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
            onValueChange={(value) =>
              handleAnswerChange(currentQuestion.id, value, currentQuestion.question)
            }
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
            Previour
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
              disabled={!answers[currentQuestion.id]}
            >
              Next
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
