"use client";

import { ReviewQuestion } from "@/services/exam-review-api";

interface InlineQuestionReviewProps {
  question: ReviewQuestion;
  questionNumber: number;
  totalQuestions: number;
}

export function InlineQuestionReview({
  question,
  questionNumber,
}: InlineQuestionReviewProps) {
  // Debug logging to see what data we're getting (can be removed in production)
  // console.log(`Question ${questionNumber} data:`, {
  //   questionId: question.questionId,
  //   userAnswer: question.userAnswer,
  //   correctAnswer: question.correctAnswer,
  //   isCorrect: question.isCorrect,
  //   options: question.options
  // });

  // Guarded correct answer raw value available to helpers and JSX
  const correctAnswerRaw = (question.correctAnswer && (question.correctAnswer as any).answer) ?? null;

  const getOptionLabel = (index: number) => {
    return String.fromCharCode(65 + index); // A, B, C, D, etc.
  };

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
    // Compare with uppercase to handle case differences
    const isUserSelected = userAnswers.includes(optionKey.toUpperCase());
    
    // For multiple-choice questions with multiple selections:
    // If the overall question is incorrect, show ALL user-selected options in red
    // This prevents revealing which parts of their answer were correct
    // Only show green when the entire answer is correct
    if (isUserSelected) {
      if (question.isCorrect) {
        // Entire answer is correct - show all selected options in green
        return "border-[1.5px] border-green-400 bg-green-50";
      } else {
        // Entire answer is incorrect - show all selected options in red
        // This applies even if some individual selections were correct
        return "border-[1.5px] border-red-400 bg-red-50";
      }
    }

    // Default - user didn't select this option (don't reveal if it's correct)
    return "border border-gray-200 bg-gray-50/30";
  };

  return (
    <div>
      {/* Question Header - Outside the box */}
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-gray-800">
          Question {questionNumber}
        </h3>
        <span className={`text-xs font-normal px-3 py-1 rounded-full ${
          question.isCorrect 
            ? 'text-green-600 bg-green-50' 
            : 'text-red-600 bg-red-50'
        }`}>
          {question.isCorrect ? 'Correct' : 'Incorrect'}
        </span>
      </div>

      {/* Question Box */}
      <div className="bg-white rounded-lg border border-gray-300 px-10 py-8">
        {/* Question Content */}
        <div className="space-y-5">
          {/* Question Text */}
          <div className="text-[15px] text-gray-800 leading-relaxed">
            {question.questionText}
          </div>

          {/* Multiple Choice Options - 2x2 Grid */}
          {question.questionType === "multiple_choice" && question.options && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              {Object.entries(question.options).map(([key, value], index) => {
                const style = getOptionStyle(key);
                return (
                  <div
                    key={key}
                    className={`flex items-center gap-3 px-5 py-[14px] rounded-xl transition-colors ${style}`}
                  >
                    <span className="text-[13px] text-gray-400 font-normal min-w-[20px]">
                      {getOptionLabel(index)}.
                    </span>
                    <span className="text-[14px] text-gray-700 leading-relaxed">{value}</span>
                  </div>
                );
              })}
            </div>
          )}

          {/* Short Answer / Text Questions */}
          {(question.questionType === "short_answer" || question.questionType === "text") && (
            <div className="space-y-3">
              {question.userAnswer && (
                <div className={`p-4 border rounded-lg ${question.isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
                  <p className="text-sm font-medium text-gray-700 mb-1">Your Answer:</p>
                  <p className="text-sm">{question.userAnswer}</p>
                </div>
              )}
              {!question.isCorrect && correctAnswerRaw && (
                <div className="p-4 border-2 border-green-500 rounded-lg bg-green-50">
                  <p className="text-sm font-medium text-green-700 mb-1">Correct Answer:</p>
                  <p className="text-sm">{String(correctAnswerRaw)}</p>
                </div>
              )}
            </div>
          )}

          {/* True/False Questions */}
          {question.questionType === "true_false" && (
            <div className="grid grid-cols-2 gap-3 pt-2">
              {['True', 'False'].map((option) => {
                const optionKey = option.toLowerCase();
                const isUserAnswer = question.userAnswer?.toLowerCase() === optionKey;
                
                // Apply the same logic as multiple choice:
                // If the overall question is incorrect, show the user's selection in red
                // Only show green when the entire answer is correct
                let style = "border border-gray-200 bg-gray-50/30";
                if (isUserAnswer) {
                  if (question.isCorrect) {
                    // Entire answer is correct - show selected option in green
                    style = "border-[1.5px] border-green-400 bg-green-50";
                  } else {
                    // Entire answer is incorrect - show selected option in red
                    style = "border-[1.5px] border-red-400 bg-red-50";
                  }
                }

                return (
                  <div
                    key={option}
                    className={`flex items-center gap-3 px-5 py-[14px] rounded-xl transition-colors ${style}`}
                  >
                    <span className="text-[14px] text-gray-700 leading-relaxed">{option}</span>
                  </div>
                );
              })}
            </div>
          )}
            

          {/* Explanation */}
          {question.explanation && (
            <div className="pt-6">
              <h4 className="text-sm font-semibold text-gray-800 mb-3">Explanation</h4>
              <div className="bg-gray-50/80 rounded-xl p-6">
                <p className="text-[13px] text-gray-600 leading-relaxed">
                  {question.explanation}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
