"use client";

import { useExamNavigation } from "@/hooks/use-exam-navigation";
import { Question, useExamState } from "@/hooks/use-exam-state";
import { useEffect } from "react";
import { QuestionNavigation } from "../_components/question-navigation";
import { QuizCard } from "../_components/quiz-card";

// Mock questions data with different types - in production this would come from an API
const mockQuestions: Question[] = [
  {
    id: "a1",
    type: "multiple-choice",
    question: "What is the correct way to create a list in Python?",
    options: [
      "list = {1, 2, 3}",
      "list = [1, 2, 3]",
      "list = (1, 2, 3)",
      "list = <1, 2, 3>",
    ],
    isAnswered: false,
    marks: 2,
  },
  {
    id: "a2",
    type: "text",
    question:
      "Explain what a function is in Python and provide a simple example.",
    isAnswered: false,
    marks: 3,
    maxLength: 200,
    placeholder: "Describe what a function is and give an example...",
  },
  {
    id: "a3",
    type: "multiple-choice",
    question: "What is the output of print(2 ** 3)?",
    options: ["6", "8", "5", "Error"],
    isAnswered: false,
    marks: 2,
  },
  {
    id: "a4",
    type: "essay",
    question:
      "Write a detailed explanation of object-oriented programming concepts including inheritance, encapsulation, and polymorphism. Provide real-world examples for each concept.",
    isAnswered: false,
    marks: 5,
    maxLength: 500,
    placeholder: "Write your detailed explanation here...",
  },
  {
    id: "a5",
    type: "code",
    question:
      "Write a Python function that takes a list of numbers and returns the sum of all even numbers in the list.",
    isAnswered: false,
    marks: 4,
    maxLength: 300,
    language: "python",
  },
];

export default function ExamPage() {
  const { setQuestions, startExam } = useExamState();
  const navigation = useExamNavigation();

  // Initialize exam data
  useEffect(() => {
    setQuestions(mockQuestions);
    startExam();
  }, [setQuestions, startExam]);

  if (!navigation.currentQuestion) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading exam...</p>
      </div>
    );
  }

  // Determine the action for the button based on whether it's the last question
  const handleNextOrSubmit = () => {
    if (navigation.isLastQuestion) {
      navigation.submitExam();
    } else {
      navigation.goToNext();
    }
  };

  // For the last question, enable submit if current question is answered
  // For other questions, enable next if current question is answered
  const canProceed = navigation.currentQuestion?.answer;

  return (
    <div className="grid grid-cols-6 gap-4 my-5 items-start max-w-6xl mx-auto">
      <QuestionNavigation
        questions={mockQuestions}
        currentIndex={navigation.currentQuestionIndex}
        onQuestionSelect={navigation.goToQuestion}
      />
      <QuizCard
        question={navigation.currentQuestion}
        onNext={handleNextOrSubmit}
        onPrevious={navigation.goToPrevious}
        onFlag={navigation.handleFlag}
        onAnswer={navigation.handleAnswer}
        disablePrevious={navigation.isFirstQuestion}
        disableNext={!canProceed}
        isLastQuestion={navigation.isLastQuestion}
        questionNumber={navigation.currentQuestionIndex + 1}
      />
    </div>
  );
}
