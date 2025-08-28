"use client";

import { Button } from "@/components/ui/button";
import { useAnswerQuestion, useProfileQuestions } from "@/hooks/use-profile";
import { cn } from "@/lib/utils";
import { HeartHandshake, SkipForward } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { LinkCard } from "../../_components/link-card";
import {
  OnboardingAnswer,
  OnboardingQuiz,
} from "../../_components/onboarding-quiz";

export default function GuageAssesmentPage() {
  const [showQuiz, setShowQuiz] = useState(false);
  const router = useRouter();

  const { data: profileQuestions } = useProfileQuestions();
  const answerQuestion = useAnswerQuestion();

  // Get optional questions (non-required questions) for the assessment
  const optionalQuestions = (profileQuestions || [])
    .filter((question) => question.isActive && !question.isRequired)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .map((question, index) => ({
      id: question.id,
      question: question.questionText,
      options: question.options,
      label: question.label,
      description: question.description,
      isRequired: question.isRequired,
      category: question.category,
      weight: question.weight,
    }));

  // Handle individual answer submission (called on each "Next" click)
  const handleAnswerSubmit = async (
    questionId: string,
    answer: OnboardingAnswer
  ) => {
    try {
      await answerQuestion.mutateAsync({
        questionId,
        answerValue: answer.answer,
        answerMetadata: {},
      });
    } catch (error) {
      console.error("Error saving answer:", error);
      throw error; // Re-throw to be handled by the quiz component
    }
  };

  // Handle final completion (just navigation, no additional API calls)
  const handleSubmit = async (answers: Record<string, OnboardingAnswer>) => {
    toast.success("Assessment completed successfully!");
    router.push("/home");
  };

  return (
    <div
      className={cn("h-full flex flex-col", { "justify-center": !showQuiz })}
    >
      {!showQuiz ? (
        <div className="space-y-5">
          <LinkCard
            onClick={() => setShowQuiz(true)}
            title="Gauge Your Skills"
            description="Take a short assessment to identify your strengths and receive tailored course recommendations based on your results."
            linkText="Start now"
            time="Take 2-3 minutes"
            icon={
              <div className="bg-linear-to-t from-indigo-400 to-primary rounded-full p-2">
                <HeartHandshake className="size-4 text-white" />
              </div>
            }
          />
          <Link href="/home">
            <Button variant="ghost" size="sm">
              <SkipForward />
              <span>Skip for now</span>
            </Button>
          </Link>
        </div>
      ) : (
        <div className="h-full">
          {!profileQuestions || optionalQuestions.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <p className="text-muted-foreground mb-4">
                  No assessment questions available.
                </p>
                <Button onClick={() => router.push("/home")}>
                  Continue to Home
                </Button>
              </div>
            </div>
          ) : (
            <OnboardingQuiz
              questions={optionalQuestions}
              onSubmit={handleSubmit}
              onAnswerSubmit={handleAnswerSubmit}
            />
          )}
        </div>
      )}
    </div>
  );
}
