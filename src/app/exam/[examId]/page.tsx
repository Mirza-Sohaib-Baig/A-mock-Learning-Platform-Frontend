"use client";

import { useExamNavigation } from "@/hooks/use-exam-navigation";
import { Question, useExamState } from "@/hooks/use-exam-state";
import { useEffect } from "react";
import { QuestionNavigation } from "../_components/question-navigation";
import { QuizCard } from "../_components/quiz-card";

// Mock questions data - in production this would come from an API
const mockQuestions: Question[] = [
  {
    id: "a1",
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
    question: "Which of the following is used to define a function in Python?",
    options: ["def", "function", "func", "define"],
    isAnswered: false,
    marks: 2,
  },
  {
    id: "a3",
    question: "What is the output of print(2 ** 3)?",
    options: ["6", "8", "5", "Error"],
    isAnswered: false,
    marks: 3,
  },
  {
    id: "a4",
    question: "Which method is used to add an element to a list?",
    options: ["add()", "append()", "insert()", "push()"],
    isAnswered: false,
    marks: 2,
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
