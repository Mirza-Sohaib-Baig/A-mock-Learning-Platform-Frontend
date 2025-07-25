"use client";

import { Badge } from "@/components/ui/badge";
import { Trash2 } from "lucide-react";
import { QuestionsHeader } from "./questions-header";

interface Question {
  id: string;
  number: string;
  type: "MCQ";
  difficulty: "Easy" | "Medium" | "Hard";
  text: string;
}

const mockQuestions: Question[] = [
  {
    id: "1",
    number: "Q1.",
    type: "MCQ",
    difficulty: "Medium",
    text: "Define polymorphism in programming.",
  },
  {
    id: "2",
    number: "Q2.",
    type: "MCQ",
    difficulty: "Hard",
    text: "Explain the concept of object-Oriented programming and its main principles.",
  },
  {
    id: "3",
    number: "Q3.",
    type: "MCQ",
    difficulty: "Hard",
    text: "Define polymorphism in programming.",
  },
  {
    id: "4",
    number: "Q4.",
    type: "MCQ",
    difficulty: "Medium",
    text: "Explain the concept of object-Oriented programming and its main principles.",
  },
  {
    id: "5",
    number: "",
    type: "MCQ",
    difficulty: "Medium",
    text: "What is the time complexity of binary search?",
  },
  {
    id: "6",
    number: "",
    type: "MCQ",
    difficulty: "Hard",
    text: "Explain the concept of Object-Oriented Programming and its main principles.",
  },
];

function QuestionCard({ question }: { question: Question }) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case "Medium":
        return "bg-[#333] text-white";
      case "Hard":
        return "bg-[#EF4444] text-white";
      case "Easy":
        return "bg-green-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  return (
    <div className="flex h-[79px] w-full items-center rounded-[5.732px] border-[1.146px] border-[#E4E4E4] bg-white px-5">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          {question.number && (
            <span className="text-[13.756px] font-medium text-black">
              {question.number}
            </span>
          )}
          <Badge
            variant="secondary"
            className="h-[18px] rounded-[20px] border border-[#E4E4E4] bg-[#ECECEC] px-2 py-0.5 text-[10px] font-semibold text-[#333]"
          >
            {question.type}
          </Badge>
          <Badge
            className={`h-[18px] rounded-[20px] px-2 py-0.5 text-[10px] font-semibold ${getDifficultyColor(question.difficulty)}`}
          >
            {question.difficulty}
          </Badge>
        </div>
        <p className="text-[13.756px] font-medium text-black">
          {question.text}
        </p>
      </div>
      <button className="ml-4 flex h-[17px] w-[17px] items-center justify-center text-[#989898] hover:text-red-500">
        <Trash2 className="h-4 w-4" />
      </button>
    </div>
  );
}

export function QuestionLibrary() {
  return (
    <div className="w-full max-w-[1054px]">
      <QuestionsHeader />
      <div className="space-y-4">
        {mockQuestions.map((question) => (
          <QuestionCard key={question.id} question={question} />
        ))}
      </div>
    </div>
  );
}
