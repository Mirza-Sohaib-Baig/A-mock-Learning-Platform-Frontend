"use client";

import { Button } from "@/components/ui/button";
import { CourseQuizAttemptsService } from "@/services/course-quiz-attempts-api";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { Home } from "lucide-react";
import { useState } from "react";

interface QuizResultInterfaceProps {
  attemptId: string;
  onBackToOverview: () => void;
  onRetakeQuiz?: () => void;
  onContinueToNext?: () => void;
}

export function QuizResultInterface({
  attemptId,
  onBackToOverview,
  onRetakeQuiz,
  onContinueToNext
}: QuizResultInterfaceProps) {
  const [showQuizReview, setShowQuizReview] = useState(false);

  // Fetch quiz review data
  const { data: reviewData, isLoading, error } = useQuery({
    queryKey: ['quiz-review', attemptId],
    queryFn: () => new CourseQuizAttemptsService().getQuizReview(attemptId),
    enabled: !!attemptId,
  });

  if (isLoading) {
    return (
      <div className="flex-1 bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading quiz results...</p>
        </div>
      </div>
    );
  }

  if (error || !reviewData) {
    return (
      <div className="flex-1 bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="h-16 w-16 text-red-500 mx-auto mb-4">❌</div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Results</h2>
          <p className="text-gray-600 mb-4">Unable to load quiz results. Please try again.</p>
          <Button onClick={onBackToOverview} variant="outline">
            Back to Overview
          </Button>
        </div>
      </div>
    );
  }

  const { quiz, course, attempt, results } = reviewData;
  const { score, percentage, passed, totalQuestions, correctAnswers } = results;

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      hour: '2-digit', 
      minute: '2-digit',
      timeZone: 'America/Los_Angeles'
    }) + ' PDT';
  };

  return (
    <div className="flex-1 bg-white overflow-y-auto">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Go Home Button - Static at top */}
        <motion.div 
          className="mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.1, duration: 0.4, ease: "easeOut" }}
        >
          <Button
            variant="outline"
            className="group inline-flex items-center gap-1.5 sm:gap-2 px-3 py-2 sm:px-4 sm:py-2.5 bg-white border-2 border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 rounded-lg shadow-sm transition-all hover:shadow-md hover:-translate-y-0.5 active:translate-y-0"
            onClick={onBackToOverview}
            aria-label="Go back to course content"
          >
            <Home className="h-4 w-4 transition-transform group-hover:-translate-x-0.5" />
            <span className="hidden sm:inline-block font-medium text-sm">Back to Course</span>
          </Button>
        </motion.div>

        {/* Main Result Card - Responsive and positioned at top */}
        <motion.div
          className={`${passed ? 'bg-green-100' : 'bg-red-50'} rounded-xl px-4 py-5 sm:px-6 sm:py-6 relative`}
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.8 }}
        >
          {/* Decorative circles - smaller for compact card */}
          <div className="absolute top-2 right-4 w-12 h-12 bg-white/30 rounded-full"></div>
          <div className="absolute bottom-3 left-4 w-8 h-8 bg-white/20 rounded-full"></div>
          <div className="absolute top-8 right-12 w-3 h-3 bg-pink-300/50 rounded-full"></div>
          <div className="absolute bottom-8 right-20 w-2 h-2 bg-yellow-300/40 rounded-full"></div>

          {/* Header row with title and buttons - Responsive */}
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-6 relative z-10">
            <motion.h2 
              className="text-lg sm:text-xl lg:text-2xl font-bold text-gray-800 text-center sm:text-left"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            >
              Your Grade
            </motion.h2>
            
            {/* Buttons - Responsive layout */}
            <motion.div 
              className="flex flex-wrap justify-center sm:justify-end gap-2"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
            >
              <Button 
                variant="outline"
                className="px-4 sm:px-8 py-2 border-gray-300 text-gray-700 hover:bg-gray-50 bg-white font-medium text-xs rounded-md h-8"
                onClick={onRetakeQuiz}
              >
                Take Quiz Again
              </Button>
              
              <Button 
                className="px-3 py-2 bg-gray-800 hover:bg-gray-900 text-white font-medium text-xs rounded-md h-8"
                onClick={() => setShowQuizReview(!showQuizReview)}
              >
                {showQuizReview ? 'Hide Feedback' : 'Feedback'}
              </Button>
              
              <Button 
                className="px-3 py-2 bg-gray-800 hover:bg-gray-900 text-white font-medium text-xs rounded-md h-8"
                onClick={onContinueToNext}
              >
                Next
              </Button>
            </motion.div>
          </div>

          {/* Fuller confetti animation from center of entire card */}
          {passed && (
            <>
              {/* Main confetti particles - increased to 60 */}
              {Array.from({ length: 60 }).map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute rounded-full pointer-events-none"
                  style={{
                    backgroundColor: [
                      '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', 
                      '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F', 
                      '#BB8FCE', '#85C1E9', '#F8C471', '#82E0AA',
                      '#FF69B4', '#FFD700', '#00CED1', '#FF4500'
                    ][i % 16],
                    width: `${Math.random() * 4 + 2}px`,
                    height: `${Math.random() * 4 + 2}px`,
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)'
                  }}
                  initial={{ 
                    opacity: 0,
                    scale: 0,
                    x: 0,
                    y: 0,
                  }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.8],
                    x: (Math.random() - 0.5) * 600,
                    y: (Math.random() - 0.5) * 400,
                    rotate: Math.random() * 720,
                  }}
                  transition={{ 
                    duration: 3 + Math.random() * 1,
                    delay: 1.2 + Math.random() * 1.2,
                    ease: "easeOut"
                  }}
                />
              ))}

              {/* Heart confetti */}
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={`heart-${i}`}
                  className="absolute pointer-events-none text-pink-400"
                  style={{
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    fontSize: `${Math.random() * 6 + 6}px`
                  }}
                  initial={{ 
                    opacity: 0,
                    scale: 0,
                    x: 0,
                    y: 0,
                  }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.6],
                    x: (Math.random() - 0.5) * 480,
                    y: (Math.random() - 0.5) * 320,
                    rotate: Math.random() * 180,
                  }}
                  transition={{ 
                    duration: 3.2,
                    delay: 1.6 + Math.random() * 0.6,
                    ease: "easeOut"
                  }}
                >
                  💖
                </motion.div>
              ))}

              {/* Diamond shapes */}
              {Array.from({ length: 20 }).map((_, i) => (
                <motion.div
                  key={`diamond-${i}`}
                  className="absolute pointer-events-none"
                  style={{
                    width: '6px',
                    height: '6px',
                    backgroundColor: [
                      '#FFD700', '#FF69B4', '#00CED1', '#FF4500',
                      '#9370DB', '#32CD32', '#FF1493', '#00BFFF'
                    ][i % 8],
                    left: '50%',
                    top: '50%',
                    transform: 'translate(-50%, -50%) rotate(45deg)',
                  }}
                  initial={{ 
                    opacity: 0,
                    scale: 0,
                    x: 0,
                    y: 0,
                  }}
                  animate={{ 
                    opacity: [0, 1, 0],
                    scale: [0, 1, 0.4],
                    x: (Math.random() - 0.5) * 550,
                    y: (Math.random() - 0.5) * 380,
                    rotate: Math.random() * 360 + 45,
                  }}
                  transition={{ 
                    duration: 2.8,
                    delay: 1.3 + Math.random() * 1,
                    ease: "easeOut"
                  }}
                />
              ))}
              
              {/* Burst effect from center of card - enhanced */}
              {Array.from({ length: 12 }).map((_, i) => (
                <motion.div
                  key={`burst-${i}`}
                  className="absolute pointer-events-none rounded-full"
                  style={{
                    width: '2px',
                    height: `${Math.random() * 8 + 12}px`,
                    backgroundColor: [
                      '#FFD700', '#FF69B4', '#00CED1', '#FF4500'
                    ][i % 4],
                    left: '50%',
                    top: '50%',
                    transformOrigin: '50% 100%',
                    transform: 'translate(-50%, -50%)'
                  }}
                  initial={{ 
                    scale: 0,
                    rotate: i * 30,
                  }}
                  animate={{ 
                    scale: [0, 1, 0],
                    opacity: [0, 1, 0],
                  }}
                  transition={{ 
                    duration: 1.2,
                    delay: 1.5,
                    ease: "easeOut"
                  }}
                />
              ))}
            </>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Left section - Submitted and Your Highest side by side, Score below */}
            <div className="space-y-4">
              {/* Top row - Submitted and Your Highest horizontal */}
              <div className="grid grid-cols-2 gap-6">
                <div>
                  <p className="text-gray-800 font-semibold text-sm mb-1">Your latest</p>
                  <p className="text-gray-600 text-xs">
                    {percentage.toFixed(1)}%
                  </p>
                </div>
                
                <div>
                  <p className="text-gray-800 font-semibold text-sm mb-1">Submitted</p>
                  <p className="text-gray-600 text-xs">
                    {formatDate(attempt.completedAt)}
                  </p>
                </div>
              </div>

              {/* Large Score */}
              <motion.div
                className={`text-4xl font-bold ${passed ? 'text-green-600' : 'text-red-600'} leading-none`}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 1, duration: 0.8, type: "spring" }}
              >
                {percentage.toFixed(1)}%
              </motion.div>
            </div>

            {/* Right section - Requirements text and Your Highest */}
            <div className="space-y-3 flex flex-col justify-end items-end">
              {/* Requirements text */}
              <div className="max-w-xs text-right">
                <p className="text-gray-700 text-xs leading-relaxed font-medium text-right">
                  To pass you need at least {parseFloat(quiz.completionThreshold)}%. We Keep your highest score.
                </p>
              </div>
              
              <div className="text-right">
                <p className="text-gray-800 font-semibold text-sm mb-1">Your Highest:</p>
                <p className="text-gray-600 text-xs">{percentage.toFixed(1)}%</p>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quiz Questions Review - Inline below grade card */}
        <AnimatePresence>
          {showQuizReview && (
            <motion.div
              className="mt-8 space-y-6"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
            >
              {reviewData.questions.map((question, index) => (
                <div key={question.questionId} className="space-y-4">
                  {/* Question Header - Outside the box */}
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-semibold text-gray-900">
                      Question {index + 1}
                    </h3>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      question.userAnswer === null 
                        ? 'bg-yellow-100 text-yellow-700'
                        : question.isCorrect 
                          ? 'bg-green-100 text-green-700' 
                          : 'bg-red-100 text-red-700'
                    }`}>
                      {question.userAnswer === null 
                        ? 'Unanswered' 
                        : question.isCorrect 
                          ? 'Correct' 
                          : 'Incorrect'}
                    </span>
                  </div>

                  {/* Question Content Box */}
                  <div className="bg-white rounded-2xl border border-gray-200 p-6">
                    {/* Question Text */}
                    <p className="text-gray-900 mb-6 text-base leading-relaxed">
                      {question.questionText}
                    </p>

                    {/* Additional content like Case Study link if present */}
                    {question.questionText.includes('Case Study') && (
                      <div className="mb-4">
                        <a href="#" className="text-blue-600 hover:text-blue-800 text-sm underline">
                          Case Study
                        </a>
                      </div>
                    )}

                     {/* Answer Options Grid */}
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                       {Object.entries(question.options).map(([optionKey, optionText]) => {
                         // Use new answerBreakdown structure if available, fallback to old logic
                         let containerClasses = 'p-4 rounded-lg border-2 flex items-center space-x-3';
                         let optionClasses = 'text-sm font-medium';
                         
                         // Check if question was answered
                         const isQuestionAnswered = question.userAnswer !== null && question.userAnswer?.answer;
                         
                         if (question.answerBreakdown?.choiceResults?.[optionKey]) {
                           // Use answerBreakdown when available (answered questions)
                           const choiceResult = question.answerBreakdown.choiceResults[optionKey];
                           const isSelected = choiceResult.selected;
                           const isCorrect = choiceResult.correct;
                           
                           if (isSelected && isCorrect) {
                             // ✅ User selected correctly - Green
                             containerClasses += ' border-green-500 bg-green-50';
                             optionClasses += ' text-green-900';
                           } else if (isSelected && !isCorrect) {
                             // ❌ User selected incorrectly - Red
                             containerClasses += ' border-red-500 bg-red-50';
                             optionClasses += ' text-red-900';
                           } else {
                             // ⚪ Not selected (regardless of correctness) - Gray
                             containerClasses += ' border-gray-200 bg-gray-50';
                             optionClasses += ' text-gray-700';
                           }
                         } else if (isQuestionAnswered) {
                           // Fallback to old logic for answered questions without answerBreakdown
                           const userAnswerString = question.userAnswer.answer || '';
                           const userSelectedOptions = userAnswerString.split(',').map(opt => opt.trim());
                           const isUserAnswer = userSelectedOptions.includes(optionKey);
                           
                           if (isUserAnswer) {
                             if (question.isCorrect) {
                               containerClasses += ' border-green-500 bg-green-50';
                               optionClasses += ' text-green-900';
                             } else {
                               containerClasses += ' border-red-500 bg-red-50';
                               optionClasses += ' text-red-900';
                             }
                           } else {
                             containerClasses += ' border-gray-200 bg-gray-50';
                             optionClasses += ' text-gray-700';
                           }
                         } else {
                           // ❌ Question was not answered - Show all options as gray (no selection)
                           containerClasses += ' border-gray-200 bg-gray-50';
                           optionClasses += ' text-gray-700';
                         }
                         
                         return (
                           <div key={optionKey} className={containerClasses}>
                             <div className="flex items-center space-x-3 w-full">
                               <span className="text-sm font-medium text-gray-600 min-w-[20px]">
                                 {optionKey}.
                               </span>
                               <span className={optionClasses}>
                                 {optionText}
                               </span>
                             </div>
                           </div>
                         );
                       })}
                    </div>


                    {/* Explanation Section */}
                    {(question.explanation || question.correctAnswer?.explanation) && (
                      <div className="bg-gray-50 rounded-lg p-4">
                        <h4 className="text-sm font-semibold text-gray-900 mb-2">
                          Explanation
                        </h4>
                        <p className="text-sm text-gray-700 leading-relaxed">
                          {question.explanation || question.correctAnswer?.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
