"use client";
import { useAnswerQuestion, useProfileQuestions } from "@/hooks/use-profile";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  OnboardingAnswer,
  OnboardingQuiz,
} from "../_components/onboarding-quiz";

export default function OnboardingPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: profileQuestions, isLoading: questionsLoading } =
    useProfileQuestions();
  const answerQuestion = useAnswerQuestion();

  // Filter to only active questions and map to the format expected by OnboardingQuiz
  const activeQuestions = (profileQuestions?.data || [])
    .filter((question) => question.isActive)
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

  const handleSubmit = async (answers: Record<string, OnboardingAnswer>) => {
    if (isSubmitting) return;

    setIsSubmitting(true);

    try {
      // Save each answer to the backend
      const answerPromises = Object.entries(answers).map(
        ([questionId, answer]) =>
          answerQuestion.mutateAsync({
            questionId,
            answerValue: answer.answer,
            answerMetadata: {},
          })
      );

      await Promise.all(answerPromises);

      toast.success("Profile questions saved successfully!");
      router.push("/signup/onboarding/guage-assesment");
    } catch (error) {
      toast.error("Failed to save profile questions. Please try again.");
      console.error("Error saving answers:", error);
    } finally {
      setIsSubmitting(false);
    }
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

  // Show message if no questions available
  if (!profileQuestions || activeQuestions.length === 0) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground mb-4">
            No profile questions available.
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
      <OnboardingQuiz onSubmit={handleSubmit} questions={activeQuestions} />
    </div>
  );
}
