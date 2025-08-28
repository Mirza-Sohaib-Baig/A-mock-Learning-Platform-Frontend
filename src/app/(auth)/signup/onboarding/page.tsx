"use client";
import { useAnswerQuestion, useProfileQuestions } from "@/hooks/use-profile";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  OnboardingAnswer,
  OnboardingQuiz,
} from "../_components/onboarding-quiz";

export default function OnboardingPage() {
  const router = useRouter();

  const { data: profileQuestions, isLoading: questionsLoading } =
    useProfileQuestions();
  const answerQuestion = useAnswerQuestion();

  // Filter to only active AND required questions
  const activeQuestions = (profileQuestions || [])
    .filter((question) => question.isActive && question.isRequired)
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
    toast.success("Profile questions completed successfully!");
    router.push("/signup/onboarding/guage-assesment");
  };

  if (questionsLoading) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile questions...</p>
        </div>
      </div>
    );
  }

  // Show message if no required questions available
  if (!profileQuestions || activeQuestions.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">
            No required profile questions available.
          </p>
          <button
            onClick={() => router.push("/signup/onboarding/guage-assesment")}
            className="text-primary hover:underline"
          >
            Continue to assessment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full">
      <OnboardingQuiz
        onSubmit={handleSubmit}
        onAnswerSubmit={handleAnswerSubmit}
        questions={activeQuestions}
      />
    </div>
  );
}
