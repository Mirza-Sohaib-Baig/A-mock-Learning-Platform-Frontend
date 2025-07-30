"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";

interface ExamQuestion {
  questionId: string;
  questionText: string;
  questionType: string;
  difficultyLevel: string;
  category?: string;
  order?: number;
  points?: number;
  options?: { [key: string]: string };
  correctAnswer?: { answer: string; explanation?: string };
  explanation?: string;
  isRequired?: boolean;
}

interface ExamQuestionsSectionProps {
  questions: ExamQuestion[];
  isLoading?: boolean;
  onDeleteQuestion?: (questionId: string) => void;
  title?: string;
}

function QuestionCard({ question, onDelete, index }: { question: ExamQuestion; onDelete?: (questionId: string) => void; index: number }) {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const getDifficultyColor = (difficulty: string) => {
    if (!difficulty) return "bg-gray-500 text-white";
    
    switch (difficulty.toLowerCase()) {
      case "medium":
        return "bg-[#333] text-white";
      case "hard":
        return "bg-[#EF4444] text-white";
      case "easy":
        return "bg-green-500 text-white";
      default:
        return "bg-gray-500 text-white";
    }
  };

  const getQuestionTypeDisplay = (type: string) => {
    if (!type) return "Unknown";
    
    switch (type.toLowerCase()) {
      case "multiple_choice":
        return "MCQ";
      case "true_false":
        return "T/F";
      case "essay":
        return "Essay";
      case "short_answer":
        return "Short";
      case "fill_in_the_blank":
        return "Fill";
      case "numerical":
        return "Num";
      case "matching":
        return "Match";
      default:
        return type.toUpperCase();
    }
  };

  const handleDeleteClick = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = () => {
    if (onDelete) {
      onDelete(question.questionId);
    }
    setDeleteDialogOpen(false);
  };

  return (
    <div className="flex w-full items-center rounded-[5.732px] border-[1.146px] border-[#E4E4E4] bg-white px-5 py-4">
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-3">
          {/* Question Number */}
          <span className="text-[16px] font-normal text-black">
            Q{index + 1}.
          </span>
          
          {/* Question Type Tag */}
          <Badge
            variant="secondary"
            className="h-[18px] rounded-[20px] border border-[#E4E4E4] bg-[#ECECEC] px-2 py-0.5 text-[12px] font-normal text-[#333]"
          >
            {getQuestionTypeDisplay(question.questionType)}
          </Badge>
          
          {/* Difficulty Tag */}
          <Badge
            className={`h-[18px] rounded-[20px] px-2 py-0.5 text-[12px] font-normal ${getDifficultyColor(question.difficultyLevel)}`}
          >
            {question.difficultyLevel}
          </Badge>

          {/* Points Tag */}
          {question.points && (
            <Badge variant="outline" className="h-[18px] text-[12px]">
              {question.points} pts
            </Badge>
          )}
        </div>
        
        {/* Question Text */}
        <p className="text-[18px] font-normal text-black leading-relaxed">
          {question.questionText}
        </p>
      </div>
      
      {/* Trash Icon with Delete Confirmation */}
      {onDelete && (
        <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
          <AlertDialogTrigger asChild>
            <button 
              onClick={handleDeleteClick}
              className="ml-6 flex h-6 w-6 items-center justify-center text-[#989898] hover:text-red-500 transition-colors"
            >
              <Trash2 className="h-5 w-5" />
            </button>
          </AlertDialogTrigger>
          <AlertDialogContent className="sm:max-w-[425px]">
            <AlertDialogHeader>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0">
                  <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                  </div>
                </div>
                <div>
                  <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                    Remove Question
                  </AlertDialogTitle>
                  <AlertDialogDescription className="text-gray-600">
                    Are you sure you want to remove this question from the exam? This action cannot be undone.
                  </AlertDialogDescription>
                </div>
              </div>
            </AlertDialogHeader>
            <AlertDialogFooter className="gap-3">
              <AlertDialogCancel className="border-gray-300 text-gray-700 hover:bg-gray-50">
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction 
                onClick={handleDeleteConfirm}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Remove Question
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}

export function ExamQuestionsSection({ 
  questions = [], 
  isLoading = false,
  onDeleteQuestion,
  title = "Exam Questions"
}: ExamQuestionsSectionProps) {
  // Debug: Log the questions data to see what's being passed
  console.log("ExamQuestionsSection - Questions:", questions);
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <Badge variant="outline" className="text-sm">
            Loading...
          </Badge>
        </div>
        <div className="space-y-5">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="flex w-full items-center rounded-[5.732px] border-[1.146px] border-[#E4E4E4] bg-white px-5 py-4 animate-pulse">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3">
                  <div className="h-4 w-8 bg-gray-200 rounded"></div>
                  <div className="h-[18px] w-12 bg-gray-200 rounded-full"></div>
                  <div className="h-[18px] w-16 bg-gray-200 rounded-full"></div>
                </div>
                <div className="h-5 bg-gray-200 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        <Badge variant="outline" className="text-sm">
          {questions.length} question{questions.length !== 1 ? 's' : ''}
        </Badge>
      </div>
      
      <div className="space-y-5">
        {questions.length === 0 ? (
          <div className="text-center py-8 text-gray-500 border-2 border-dashed border-gray-200 rounded-lg">
            <p>No questions added to this exam yet.</p>
            <p className="text-sm mt-1">Use the Question Library below to add questions.</p>
          </div>
        ) : (
          questions
            .filter(question => question && question.questionId) // Filter out invalid questions
            .map((question, index) => (
              <QuestionCard 
                key={question.questionId} 
                question={question} 
                onDelete={onDeleteQuestion}
                index={index}
              />
            ))
        )}
      </div>
      
      {/* Separator */}
      <div className="border-t border-gray-200 my-6"></div>
    </div>
  );
} 