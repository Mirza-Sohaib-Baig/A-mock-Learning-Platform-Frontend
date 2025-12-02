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
  // Debug logging to see what data we're getting
  console.log(`Question ${questionNumber} data:`, {
    questionId: question.questionId,
    userAnswer: question.userAnswer,
    correctAnswer: question.correctAnswer,
    isCorrect: question.isCorrect,
    options: question.options
  });

  // Guarded correct answer raw value available to helpers and JSX
  const correctAnswerRaw = (question.correctAnswer && (question.correctAnswer as any).answer) ?? null;

  const getOptionLabel = (index: number) => {
    return String.fromCharCode(65 + index); // A, B, C, D, etc.
  };

  const getOptionStyle = (optionKey: string) => {
    // Get the option text for comparison
    const optionText = question.options?.[optionKey];
    
    // Parse user answer - handle comma-separated string
    const userAnswers: string[] = typeof question.userAnswer === 'string' 
      ? question.userAnswer.split(',').map(a => a.trim())
      : Array.isArray(question.userAnswer) 
        ? (question.userAnswer as any[]).map(String)
        : question.userAnswer ? [String(question.userAnswer)] : [];
    
    // Parse correct answer - use top-level guarded value
    const correctAnswers: string[] = Array.isArray(correctAnswerRaw)
      ? correctAnswerRaw.map(String)
      : typeof correctAnswerRaw === 'string'
        ? correctAnswerRaw.split(',').map(a => a.trim())
        : correctAnswerRaw ? [String(correctAnswerRaw)] : [];
    
    // Check if this option was selected by user
    const isUserAnswer = userAnswers.includes(optionKey) || 
                        userAnswers.includes(optionKey.toLowerCase()) ||
                        userAnswers.includes(optionKey.toUpperCase()) ||
                        (optionText && userAnswers.includes(optionText));
    
    // Check if this option is correct
    const isCorrectAnswer = correctAnswers.includes(optionKey) ||
                 correctAnswers.includes(optionKey.toLowerCase()) ||
                 correctAnswers.includes(optionKey.toUpperCase()) ||
                 (optionText && correctAnswers.includes(optionText));

    // Only highlight the user's selected option: green if user's selection is correct, red if incorrect
    const isUserSelected = userAnswers.includes(optionKey) || userAnswers.includes(optionText);
    console.log(`Option ${optionKey} (${optionText}):`, {
      isUserAnswer,
      isCorrectAnswer,
      userAnswers,
      correctAnswers,
      userAnswer: question.userAnswer,
      correctAnswer: correctAnswerRaw,
      optionText
    });

    if (isUserSelected && isCorrectAnswer) {
      console.log(`Applying GREEN style to user-selected option ${optionKey}`);
      return "border-[1.5px] border-green-400 bg-green-50";
    }

    if (isUserSelected && !isCorrectAnswer) {
      console.log(`Applying RED style to user-selected option ${optionKey}`);
      return "border-[1.5px] border-red-400 bg-red-50";
    }

    // Default - very light gray border
    console.log(`Applying DEFAULT style to option ${optionKey}`);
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
                console.log(`Rendering option ${key} with style:`, style);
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
            <div className="grid grid-cols-2 gap-4">
              {['True', 'False'].map((option) => {
                const optionKey = option.toLowerCase();
                const isUserAnswer = question.userAnswer?.toLowerCase() === optionKey;
                const isCorrectAnswer = typeof correctAnswerRaw === 'string' && correctAnswerRaw.toLowerCase() === optionKey;
                
                let style = "border border-gray-200 bg-white";
                if (isCorrectAnswer) {
                  style = "border-2 border-green-500 bg-green-50";
                } else if (isUserAnswer && !isCorrectAnswer) {
                  style = "border-2 border-red-500 bg-red-50";
                }

                return (
                  <div
                    key={option}
                    className={`relative flex items-center justify-between p-4 rounded-lg transition-all ${style}`}
                  >
                    <span className="text-sm font-medium">{option}</span>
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
