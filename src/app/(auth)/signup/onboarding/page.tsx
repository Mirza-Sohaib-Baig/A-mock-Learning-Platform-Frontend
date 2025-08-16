'use client'
import { useRouter } from "next/navigation";
import { OnboardingAnswer, OnboardingQuiz } from "../_components/onboarding-quiz";

export default function OnboardingPage() {
  const router = useRouter();
  const handleSubmit = (answers: Record<string, OnboardingAnswer>) => {
    console.log(answers);
    router.push("/signup/onboarding/guage-assesment");
  };

  return (
    <div className="h-full">
      <OnboardingQuiz
        onSubmit={handleSubmit}
        questions={[
          {
            id: "1",
            question: "Q1: Experience Level",
            options: [
              "Beginner (0-2 years)",
              "Intermediate (3-5 years)",
              "Advanced (5+years)",
              "Expert (10+ years)",
            ],
            label: "Tell us about your experience level",
          },
          {
            id: "2",
            question: "Q2: Education Level",
            options: [
              "High School",
              "Associate's Degree",
              "Bachelor's Degree",
              "Master's Degree",
            ],
            label: "What is your highest level of education?",
          },
          {
            id: "3",
            question: "Q3: Learning Preferences",
            options: [
              "Visual (videos, diagrams)",
              "Auditory (audio, podcasts)",
              "Kinesthetic (hands-on, physical)",
              "Text-based (articles, books)",
            ],
            label: "Help us understand how you learn best",
          },
        ]}
      />
    </div>
  );
}
