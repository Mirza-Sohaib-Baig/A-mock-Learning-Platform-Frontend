"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { CourseQuizAttemptsService, QuizReviewQuestion } from "@/services/course-quiz-attempts-api";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, CheckCircle2, ChevronLeft, ChevronRight, Clock, XCircle } from "lucide-react";
import { useCallback, useState } from "react";

interface QuizReviewInterfaceProps {
  attemptId: string;
  onBackToOverview: () => void;
  onRetakeQuiz?: () => void;
  onContinueToNext?: () => void;
}

export function QuizReviewInterface({
  attemptId,
  onBackToOverview,
  onRetakeQuiz,
  onContinueToNext
}: QuizReviewInterfaceProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [showResults, setShowResults] = useState(true);

  // Fetch quiz review data
  const { data: reviewData, isLoading, error } = useQuery({
    queryKey: ['quiz-review', attemptId],
    queryFn: () => new CourseQuizAttemptsService().getQuizReview(attemptId),
    enabled: !!attemptId,
  });

  const currentQuestion = reviewData?.questions?.[currentQuestionIndex];
  const totalQuestions = reviewData?.questions?.length || 0;

  const handlePrevious = useCallback(() => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(prev => prev - 1);
    }
  }, [currentQuestionIndex]);

  const handleNext = useCallback(() => {
    if (currentQuestionIndex < totalQuestions - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    }
  }, [currentQuestionIndex, totalQuestions]);

  const handleQuestionNavigation = useCallback((index: number) => {
    setCurrentQuestionIndex(index);
  }, []);

  const getQuestionStatus = useCallback((question: QuizReviewQuestion) => {
    if (question.isCorrect) return 'correct';
    if (question.userAnswer.answer) return 'incorrect';
    return 'unanswered';
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'correct':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'incorrect':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'unanswered':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'correct':
        return <CheckCircle2 className="h-4 w-4" />;
      case 'incorrect':
        return <XCircle className="h-4 w-4" />;
      case 'unanswered':
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <AlertCircle className="h-4 w-4" />;
    }
  };

  const isUserAnswerCorrect = useCallback((option: any, question: QuizReviewQuestion | undefined) => {
    if (!question?.userAnswer?.answer) return false;
    
    const userAnswer = question.userAnswer.answer;
    
    if (Array.isArray(userAnswer)) {
      return userAnswer.includes(option.id);
    }
    return userAnswer === option.id;
  }, []);

  const isCorrectAnswer = useCallback((option: any, question: QuizReviewQuestion | undefined) => {
    if (!question?.correctAnswer?.answer) return false;
    
    const correctAnswer = question.correctAnswer.answer;
    
    if (Array.isArray(correctAnswer)) {
      return correctAnswer.includes(option.id);
    }
    return correctAnswer === option.id;
  }, []);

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
          <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Error Loading Results</h2>
          <p className="text-gray-600 mb-4">Unable to load quiz results. Please try again.</p>
          <Button onClick={onBackToOverview} variant="outline">
            Back to Overview
          </Button>
        </div>
      </div>
    );
  }

  // Show results summary
  if (showResults) {
    // Show loading state if data is not yet available
    if (isLoading || !reviewData) {
      return (
        <div className="flex-1 bg-white flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading quiz results...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="flex-1 bg-white">
        {/* Header with grade */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 border-b">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{reviewData?.quiz?.quizTitle || 'Quiz'}</h1>
              <p className="text-gray-600">{reviewData?.course?.title || 'Course'}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-blue-600">
                Your Grade: {reviewData?.results?.percentage?.toFixed(1) || '0'}%
              </div>
              <p className="text-sm text-gray-600">
                To pass you need to score {reviewData?.quiz?.completionThreshold || 70}% and keep your highest score.
              </p>
            </div>
          </div>
        </div>

        {/* Status Cards */}
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600 mb-1">
                  {reviewData?.results?.percentage?.toFixed(1) || '0'}%
                </div>
                <p className="text-sm text-gray-600">Final Score</p>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <Clock className="h-6 w-6 text-gray-600 mx-auto mb-2" />
                <div className="text-lg font-bold text-gray-900 mb-1">
                  {reviewData?.attempt?.timeSpent || 0} minutes
                </div>
                <p className="text-sm text-gray-600">Time Spent</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-lg font-bold text-green-600 mb-1">
                  {reviewData?.results?.correctAnswers || 0}
                </div>
                <p className="text-sm text-gray-600">Correct</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className={`text-lg font-bold mb-1 ${reviewData?.results?.passed ? 'text-green-600' : 'text-red-600'}`}>
                  {reviewData?.results?.passed ? 'Passed' : 'Failed'}
                </div>
                <p className="text-sm text-gray-600">Status</p>
              </CardContent>
            </Card>
          </div>

          {/* Result Icon and Message */}
          <div className="text-center mb-8">
            {reviewData?.results?.passed ? (
              <CheckCircle2 className="h-20 w-20 text-green-500 mx-auto mb-4" />
            ) : (
              <XCircle className="h-20 w-20 text-red-500 mx-auto mb-4" />
            )}
            <h2 className="text-3xl font-bold text-gray-900 mb-2">
              {reviewData?.results?.passed ? "Quiz Passed!" : "Quiz Failed"}
            </h2>
            <p className="text-gray-600 text-lg">
              You scored {reviewData?.results?.percentage?.toFixed(1) || '0'}% ({reviewData?.results?.correctAnswers || 0}/{reviewData?.results?.totalQuestions || 0} questions)
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-4">
            {reviewData?.nextActions?.canRetake && (
              <Button
                onClick={onRetakeQuiz}
                variant="outline"
                className="px-6"
              >
                Take Quiz Again
              </Button>
            )}
            
            {reviewData?.nextActions?.canViewAnswers && (
              <Button
                onClick={() => setShowResults(false)}
                className="px-6"
              >
                Review Answers
              </Button>
            )}
            
            <Button
              onClick={onContinueToNext}
              className="bg-green-600 hover:bg-green-700 px-6"
            >
              Continue to Next
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show question review
  if (!reviewData?.questions || reviewData.questions.length === 0) {
    return (
      <div className="flex-1 bg-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading questions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full bg-white flex w-full">
      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-bold text-gray-900">Quiz Review</h1>
              <p className="text-sm text-gray-600">{reviewData?.quiz?.quizTitle || 'Quiz'}</p>
            </div>
            <Button
              onClick={() => setShowResults(true)}
              variant="outline"
              size="sm"
            >
              Back to Results
            </Button>
          </div>
        </div>

        {/* Question Area */}
        <div className="flex-1 p-6 flex flex-col">
          <div className="flex-1">
            <div className="max-w-none">
              {/* Question Header */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-4">
                  <h2 className="text-lg font-bold text-gray-900">
                    Question {currentQuestionIndex + 1}
                  </h2>
                  <div className={cn(
                    "px-3 py-1 rounded-full text-sm font-medium border flex items-center gap-2",
                    getStatusColor(getQuestionStatus(currentQuestion!))
                  )}>
                    {getStatusIcon(getQuestionStatus(currentQuestion!))}
                    {getQuestionStatus(currentQuestion!).charAt(0).toUpperCase() + getQuestionStatus(currentQuestion!).slice(1)}
                  </div>
                  <div className="text-sm text-gray-600">
                    {currentQuestion?.pointsEarned}/{currentQuestion?.maxPoints} points
                  </div>
                </div>
                <p className="text-gray-800 text-base leading-relaxed">
                  {currentQuestion?.questionText}
                </p>
              </div>

              {/* Answer Options */}
              <div className="space-y-3 mb-6">
                {currentQuestion?.options?.map((option) => {
                  const isUserSelected = isUserAnswerCorrect(option, currentQuestion);
                  const isCorrect = isCorrectAnswer(option, currentQuestion);
                  
                  let bgColor = 'bg-gray-50 border-gray-200';
                  let textColor = 'text-gray-700';
                  let iconElement = null;
                  
                  if (isCorrect) {
                    bgColor = 'bg-green-50 border-green-300';
                    textColor = 'text-green-800';
                    iconElement = <CheckCircle2 className="h-5 w-5 text-green-600" />;
                  } else if (isUserSelected && !isCorrect) {
                    bgColor = 'bg-red-50 border-red-300';
                    textColor = 'text-red-800';
                    iconElement = <XCircle className="h-5 w-5 text-red-600" />;
                  }
                  
                  return (
                    <div
                      key={option.id}
                      className={cn(
                        "flex items-center justify-between p-4 rounded-lg border",
                        bgColor
                      )}
                    >
                      <div className="flex items-center space-x-3">
                        <div className={cn(
                          "w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-medium",
                          isCorrect ? 'border-green-500 bg-green-500 text-white' :
                          isUserSelected ? 'border-red-500 bg-red-500 text-white' :
                          'border-gray-300 bg-white text-gray-600'
                        )}>
                          {option.id.toUpperCase()}
                        </div>
                        <Label className={cn("flex-1 cursor-default", textColor)}>
                          {option.text}
                        </Label>
                      </div>
                      {iconElement}
                    </div>
                  );
                })}
              </div>

              {/* Explanation */}
              {currentQuestion?.explanation && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                  <h4 className="font-medium text-blue-900 mb-2">Explanation</h4>
                  <p className="text-blue-800 text-sm leading-relaxed">
                    {currentQuestion.explanation}
                  </p>
                </div>
              )}

              {/* Feedback */}
              {currentQuestion?.feedback && (
                <div className={cn(
                  "border rounded-lg p-4",
                  currentQuestion.isCorrect 
                    ? "bg-green-50 border-green-200" 
                    : "bg-red-50 border-red-200"
                )}>
                  <h4 className={cn(
                    "font-medium mb-2",
                    currentQuestion.isCorrect ? "text-green-900" : "text-red-900"
                  )}>
                    Feedback
                  </h4>
                  <p className={cn(
                    "text-sm leading-relaxed",
                    currentQuestion.isCorrect ? "text-green-800" : "text-red-800"
                  )}>
                    {currentQuestion.feedback}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <Button
              onClick={handlePrevious}
              disabled={currentQuestionIndex === 0}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex gap-2">
              <Button
                onClick={handleNext}
                disabled={currentQuestionIndex === totalQuestions - 1}
                className="flex items-center gap-2"
              >
                Next
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Question Navigation */}
      <div className="w-[300px] border-l border-gray-200 bg-white p-4 flex-shrink-0">
        <div className="mb-6">
          <h3 className="text-sm font-bold text-gray-900 mb-4">Question Navigation</h3>
          
          <div className="grid grid-cols-5 gap-2">
            {reviewData?.questions?.map((question, index) => {
              const status = getQuestionStatus(question);
              let bgColor = 'bg-gray-100 text-gray-700';
              let borderColor = '';
              
              if (status === 'correct') {
                bgColor = 'bg-green-100 text-green-700';
              } else if (status === 'incorrect') {
                bgColor = 'bg-red-100 text-red-700';
              } else if (status === 'unanswered') {
                bgColor = 'bg-orange-100 text-orange-700';
              }
              
              if (index === currentQuestionIndex) {
                borderColor = 'border-blue-500 border-2';
              }

              return (
                <button
                  key={question.questionId}
                  onClick={() => handleQuestionNavigation(index)}
                  className={cn(
                    "w-10 h-10 rounded-full text-xs font-medium hover:opacity-80 transition-opacity",
                    bgColor,
                    borderColor
                  )}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Legend */}
        <div className="space-y-3">
          <h4 className="text-sm font-medium text-gray-900">Legend</h4>
          <div className="space-y-2 text-xs">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-100"></div>
              <span className="text-gray-600">Correct</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-red-100"></div>
              <span className="text-gray-600">Incorrect</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-orange-100"></div>
              <span className="text-gray-600">Unanswered</span>
            </div>
          </div>
        </div>

        {/* Back to Overview Button */}
        <Button
          onClick={onBackToOverview}
          variant="outline"
          className="w-full mt-6"
        >
          Back to Overview
        </Button>
      </div>
    </div>
  );
}