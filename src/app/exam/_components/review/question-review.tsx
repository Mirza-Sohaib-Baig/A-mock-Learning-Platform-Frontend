"use client";

import { ReviewQuestion } from "@/services/exam-review-api";
import { Check, X } from "lucide-react";

interface QuestionReviewProps {
  question: ReviewQuestion;
  questionNumber: number;
  totalQuestions: number;
}

export function QuestionReview({
  question,
  questionNumber,
  totalQuestions,
}: QuestionReviewProps) {
  const optionLabels = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];

  const getOptionStyle = (optionKey: string) => {
    const isUserAnswer = question.userAnswer === optionKey;
    const isCorrectAnswer = question.correctAnswer.answer === optionKey;

    if (isCorrectAnswer) {
      // Correct answer - green border and background
      return "border-green-500 bg-green-50";
    }
    
    if (isUserAnswer && !isCorrectAnswer) {
      // Wrong answer selected by user - red border and background
      return "border-red-500 bg-red-50";
    }

    // Default - gray border
    return "border-gray-300 hover:bg-gray-50";
  };

  const getOptionIcon = (optionKey: string) => {
    const isUserAnswer = question.userAnswer === optionKey;
    const isCorrectAnswer = question.correctAnswer.answer === optionKey;

    if (isCorrectAnswer) {
      return <Check className="h-4 w-4 text-green-600" />;
    }
    
    if (isUserAnswer && !isCorrectAnswer) {
      return <X className="h-4 w-4 text-red-600" />;
    }

    return null;
  };

  return (
    <div className="space-y-4">
      {/* Question Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold text-gray-700">
            Question {questionNumber}
          </span>
          {question.isCorrect ? (
            <span className="text-xs font-medium text-green-600">
              Correct
            </span>
          ) : (
            <span className="text-xs font-medium text-red-600">
              Incorrect
            </span>
          )}
        </div>
      </div>

      {/* Question Text */}
      <div className="text-sm font-medium text-gray-900 leading-relaxed">
        {question.questionText}
      </div>

      {/* Multiple Choice Options */}
      {question.questionType === "multiple_choice" && question.options && (
        <div className="grid grid-cols-2 gap-3">
          {Object.entries(question.options).map(([key, value], index) => (
            <div
              key={key}
              className={`relative flex items-center gap-3 px-4 py-3 border-2 rounded-lg transition-colors ${getOptionStyle(key)}`}
            >
              <span className="flex-shrink-0 text-sm font-semibold text-gray-600">
                {optionLabels[index]}.
              </span>
              <span className="text-sm flex-1">{value}</span>
              {getOptionIcon(key)}
            </div>
          ))}
        </div>
      )}

      {/* Short Answer / Text Questions */}
      {(question.questionType === "short_answer" || question.questionType === "text") && (
        <div className="space-y-3">
          {question.userAnswer && (
            <div className="p-4 border rounded-lg bg-gray-50">
              <p className="text-sm font-medium text-gray-700 mb-1">Your Answer:</p>
              <p className="text-sm">{question.userAnswer}</p>
            </div>
          )}
          {question.correctAnswer.answer && (
            <div className="p-4 border-2 border-green-500 rounded-lg bg-green-50">
              <p className="text-sm font-medium text-green-700 mb-1">Correct Answer:</p>
              <p className="text-sm">{question.correctAnswer.answer}</p>
            </div>
          )}
        </div>
      )}

      {/* True/False Questions */}
      {question.questionType === "true_false" && (
        <div className="space-y-3">
          {['True', 'False'].map((option) => {
            const optionKey = option.toLowerCase();
            const isUserAnswer = question.userAnswer?.toLowerCase() === optionKey;
            const isCorrectAnswer = question.correctAnswer.answer.toLowerCase() === optionKey;
            
            let style = "border-gray-300 hover:bg-gray-50";
            if (isCorrectAnswer) {
              style = "border-green-500 bg-green-50";
            } else if (isUserAnswer && !isCorrectAnswer) {
              style = "border-red-500 bg-red-50";
            }

            return (
              <div
                key={option}
                className={`relative flex items-center justify-between p-4 border-2 rounded-lg transition-colors ${style}`}
              >
                <span className="text-sm font-medium">{option}</span>
                {isCorrectAnswer && <Check className="h-4 w-4 text-green-600" />}
                {isUserAnswer && !isCorrectAnswer && <X className="h-4 w-4 text-red-600" />}
              </div>
            );
          })}
        </div>
      )}

      {/* Explanation */}
      {question.explanation && (
        <div className="mt-4">
          <h4 className="text-sm font-semibold text-gray-700 mb-2">Explanation</h4>
          <p className="text-sm text-gray-600 leading-relaxed bg-gray-50 p-3 rounded-lg">
            {question.explanation}
          </p>
        </div>
      )}
    </div>
  );
}
