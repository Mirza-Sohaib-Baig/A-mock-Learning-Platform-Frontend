"use client";

import { ReviewQuestion } from "@/services/exam-review-api";
// Icons removed by request — feedback now uses color highlights only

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
    // Parse user answer - handle comma-separated string or single value
    // The userAnswer from API should be option keys (A, B, C, D) or comma-separated keys
    const userAnswerStr = question.userAnswer 
      ? String(question.userAnswer).trim() 
      : '';
    
    const userAnswers: string[] = userAnswerStr
      ? userAnswerStr.split(',').map(a => a.trim().toUpperCase())
      : [];
    
    // Check if this option key was selected by the user
    const isUserSelected = userAnswers.includes(optionKey.toUpperCase());
    
    // Only check if this is the correct answer if the user selected it
    // We don't want to reveal the correct answer if the user didn't select it
    let isCorrect = false;
    if (isUserSelected && question.correctAnswer?.answer) {
      const correctAnswerStr = String(question.correctAnswer.answer).trim();
      const correctAnswers: string[] = correctAnswerStr.includes(',')
        ? correctAnswerStr.split(',').map(a => a.trim().toUpperCase())
        : [correctAnswerStr.toUpperCase()];
      
      isCorrect = correctAnswers.includes(optionKey.toUpperCase());
    }

    // Only highlight the user's selected option.
    if (isUserSelected && isCorrect) {
      return "border-green-500 bg-green-50";
    }

    if (isUserSelected && !isCorrect) {
      return "border-red-500 bg-red-50";
    }

    return "border-gray-300 hover:bg-gray-50";
  };

  // Icons intentionally omitted: only color highlights indicate correctness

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
            </div>
          ))}
        </div>
      )}

      {/* Short Answer / Text Questions */}
      {(question.questionType === "short_answer" || question.questionType === "text") && (
        <div className="space-y-3">
          {question.userAnswer && (
            <div className={`p-4 border rounded-lg ${question.isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
              <p className={`text-sm font-medium ${question.isCorrect ? 'text-green-700' : 'text-red-700'} mb-1`}>Your Answer:</p>
              <p className="text-sm">{question.userAnswer}</p>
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
            if (isUserAnswer && isCorrectAnswer) {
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
