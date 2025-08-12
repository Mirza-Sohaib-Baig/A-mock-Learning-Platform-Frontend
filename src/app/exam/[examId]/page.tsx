"use client";

import { Button } from "@/components/ui/button";
import { Question, useExamState } from "@/hooks/use-exam-state";
import { /* use, */ useEffect, useState } from "react";
import { QuizCard } from "../_components/quiz-card";

const questions: Question[] = [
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

export default function ExamPage({}: { params: Promise<{ examId: string }> }) {
  // const { examId } = use(params);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const { setQuestions } = useExamState();

  useEffect(() => {
    setQuestions(questions);
  }, [setQuestions]);

  const handleNext = () => {
    if (currentQuestion === questions.length - 1) {
      console.log("Submit");
    } else {
      setCurrentQuestion(currentQuestion + 1);
      questions[currentQuestion].isAnswered = true;
    }
  };

  const handlePrevious = () => {
    if (currentQuestion === 0) {
      console.log("Previous");
    } else {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  return (
    <div className="grid grid-cols-6 gap-4 my-5 items-start">
      <div className="border p-4 col-span-2 rounded-xl space-y-4">
        <p className="text-sm font-medium">Questions</p>
        <div className="flex gap-2 flex-wrap">
          {questions.map((q, index) => (
            <Button
              size="icon"
              variant={q.isAnswered ? "default" : "outline"}
              key={index}
              className="rounded-lg shadow-none"
            >
              {index + 1}
            </Button>
          ))}
        </div>
      </div>
      <QuizCard
        question={questions[currentQuestion]}
        onNext={handleNext}
        onPrevious={handlePrevious}
        disablePrevious={currentQuestion === 0}
        disableNext={!questions[currentQuestion]?.answer}
        onAnswer={(option) => {
          const newQuestions = [...questions];
          newQuestions[currentQuestion].answer = option;
          setQuestions(newQuestions);
        }}
        isLastQuestion={currentQuestion === questions.length - 1}
        questionNumber={currentQuestion + 1}
      />
    </div>
  );
}
