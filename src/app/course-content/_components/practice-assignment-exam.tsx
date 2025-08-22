"use client";

import { Button } from '@/components/ui/button';
import { SimpleConfetti } from "@/components/ui/celebration-animation";
import { Checkbox } from '@/components/ui/checkbox';
import { mockPracticeAssignmentData } from '@/constants/practice-assignment-mock-data';
import { ExamResult, ExamState } from '@/types/practice-assignment';
import { Eye } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';

interface PracticeAssignmentExamProps {
  onBackToOverview: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
}

export function PracticeAssignmentExam({ 
  onBackToOverview,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false 
}: PracticeAssignmentExamProps) {
  
  const examData = mockPracticeAssignmentData;
  
  const [examState, setExamState] = useState<ExamState>({
    currentQuestionIndex: 0,
    selectedAnswers: {},
    markedForReview: new Set(),
    timeRemaining: examData.duration * 60,
    isCompleted: false,
  });
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  // Show confetti when exam is completed and passed
  useEffect(() => {
    if (showResult && examResult?.passed) {
      setShowConfetti(true);
      // Hide confetti after 3 seconds
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [showResult, examResult]);

  // Timer effect
  useEffect(() => {
    if (examState.isCompleted || showResult) return;
    
    if (examState.timeRemaining <= 0) {
      handleSubmitExam();
      return;
    }

    const timer = setInterval(() => {
      setExamState(prev => ({
        ...prev,
        timeRemaining: prev.timeRemaining - 1
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, [examState.timeRemaining, examState.isCompleted, showResult]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerSelect = (questionId: string, answerId: string) => {
    setExamState(prev => ({
      ...prev,
      selectedAnswers: {
        ...prev.selectedAnswers,
        [questionId]: answerId
      }
    }));
  };

  const handleMarkForReview = (questionId: string) => {
    setExamState(prev => {
      const newMarkedForReview = new Set(prev.markedForReview);
      if (newMarkedForReview.has(questionId)) {
        newMarkedForReview.delete(questionId);
      } else {
        newMarkedForReview.add(questionId);
      }
      return {
        ...prev,
        markedForReview: newMarkedForReview
      };
    });
  };

  const handleQuestionNavigation = (questionIndex: number) => {
    setExamState(prev => ({
      ...prev,
      currentQuestionIndex: questionIndex
    }));
  };

  const handleNextQuestion = () => {
    if (examState.currentQuestionIndex < examData.questions.length - 1) {
      setExamState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1
      }));
    }
  };

  const handlePreviousQuestion = () => {
    if (examState.currentQuestionIndex > 0) {
      setExamState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex - 1
      }));
    }
  };

  const calculateResult = useCallback((): ExamResult => {
    const questionResults = examData.questions.map(question => {
      const selectedAnswerId = examState.selectedAnswers[question.id];
      const correctAnswer = question.answers.find(answer => answer.isCorrect);
      const isCorrect = selectedAnswerId === correctAnswer?.id;
      
      return {
        questionId: question.id,
        selectedAnswerId,
        correctAnswerId: correctAnswer!.id,
        isCorrect
      };
    });

    const correctAnswers = questionResults.filter(result => result.isCorrect).length;
    const incorrectAnswers = questionResults.filter(result => result.selectedAnswerId && !result.isCorrect).length;
    const unanswered = questionResults.filter(result => !result.selectedAnswerId).length;
    const score = (correctAnswers / examData.questions.length) * 100;
    const passed = score >= examData.passingScore;
    const timeSpent = (examData.duration * 60) - examState.timeRemaining;

    return {
      totalQuestions: examData.questions.length,
      correctAnswers,
      incorrectAnswers,
      unanswered,
      score: Math.round(score),
      passed,
      timeSpent,
      questionResults
    };
  }, [examState.selectedAnswers, examState.timeRemaining, examData]);

  const handleSubmitExam = () => {
    const result = calculateResult();
    setExamResult(result);
    setExamState(prev => ({ ...prev, isCompleted: true, score: result.score }));
    setShowResult(true);
  };

  const getQuestionStatus = (questionIndex: number) => {
    const question = examData.questions[questionIndex];
    const isAnswered = examState.selectedAnswers[question.id];
    const isMarkedForReview = examState.markedForReview.has(question.id);
    
    if (showResult && examResult) {
      const result = examResult.questionResults[questionIndex];
      if (result.isCorrect) return 'correct';
      if (result.selectedAnswerId && !result.isCorrect) return 'incorrect';
      return 'unanswered';
    }
    
    if (isAnswered) return 'answered';
    if (isMarkedForReview) return 'marked';
    return 'default';
  };

  const handleRetakeExam = () => {
    setShowResult(false);
    setExamState({
      currentQuestionIndex: 0,
      selectedAnswers: {},
      markedForReview: new Set(),
      timeRemaining: examData.duration * 60,
      isCompleted: false,
    });
    setExamResult(null);
  };

  // Show result screen
  if (showResult && examResult) {
    return (
      <div className="h-full bg-white flex flex-col relative">
        {/* Confetti effect for passed exams */}
        <SimpleConfetti isVisible={showConfetti} />
        
        {/* Timer Display */}
        <div className="absolute top-4 right-4">
          <div className="w-[78px] h-[35px] border border-black/10 bg-[#929292] rounded-[10px] flex items-center justify-center">
            <div className="text-[20px] font-bold text-[#666]">
              00:00
            </div>
          </div>
        </div>

        {/* Result Content */}
        <div className="flex-1 p-8 overflow-y-auto">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-2xl font-bold text-black mb-4">Exam Completed!</h1>
              <div className="text-lg mb-6">
                <span className="text-gray-600">Your Score: </span>
                <span className={`text-2xl font-bold ${examResult.passed ? 'text-green-600' : 'text-red-600'}`}>
                  {examResult.score}%
                </span>
              </div>
              <div className={`text-lg font-semibold ${examResult.passed ? 'text-green-600' : 'text-red-600'}`}>
                {examResult.passed ? 'PASSED' : 'FAILED'}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{examResult.correctAnswers}</div>
                <div className="text-sm text-green-700">Correct Answers</div>
              </div>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{examResult.incorrectAnswers}</div>
                <div className="text-sm text-red-700">Incorrect Answers</div>
              </div>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-center">
                <div className="text-2xl font-bold text-gray-600">{examResult.unanswered}</div>
                <div className="text-sm text-gray-700">Unanswered</div>
              </div>
            </div>

            <div className="flex justify-center gap-4">
              <Button 
                onClick={onBackToOverview}
                className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
              >
                Back to Overview
              </Button>
              <Button 
                onClick={handleRetakeExam}
                variant="outline"
                className="border-[#0C5FED] text-[#0C5FED] hover:bg-[#0C5FED]/10"
              >
                Retake Exam
              </Button>
            </div>
          </div>
        </div>

        {/* Bottom Navigation */}
        <div className="flex justify-between items-center p-6 border-t border-[#E4E4E4]">
          <Button
            onClick={onPrevious}
            disabled={!canGoPrevious}
            variant="outline"
            className="w-[100px] h-[30px] text-[12px] text-[#6B7987] border-[#EAECEF] bg-white"
          >
            Previous
          </Button>
          <Button
            onClick={onNext}
            disabled={!canGoNext}
            className="w-[100px] h-[30px] text-[12px] bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
          >
            Next
          </Button>
        </div>
      </div>
    );
  }

  // Show exam interface
  const currentQuestion = examData.questions[examState.currentQuestionIndex];
  const currentQuestionId = currentQuestion?.id;
  const selectedAnswerId = examState.selectedAnswers[currentQuestionId];
  const isMarkedForReview = examState.markedForReview.has(currentQuestionId);

  return (
    <div className="h-full bg-white flex">
      {/* Timer Display */}
      <div className="absolute top-4 right-[408px]">
        <div className="w-[78px] h-[35px] border border-black/10 bg-[#929292] rounded-[10px] flex items-center justify-center">
          <div className="text-[20px] font-bold text-[#666]">
            {formatTime(examState.timeRemaining)}
          </div>
        </div>
      </div>

      {/* Question Content */}
      <div className="flex-1 flex">
        {/* Question Area */}
        <div className="flex-1 p-6 flex flex-col">
          <div className="flex-1">
            <div className="max-w-[564px]">
              {/* Question */}
              <div className="mb-6">
                <h2 className="text-[14px] font-bold text-black mb-2">
                  Q{examState.currentQuestionIndex + 1}: {currentQuestion.question}
                </h2>
                <p className="text-[12px] text-[#666] mb-6">Choose one option</p>
              </div>

              {/* Answer Options */}
              <div className="grid grid-cols-2 gap-4 mb-8">
                {currentQuestion.answers.map((answer) => (
                  <div
                    key={answer.id}
                    className={`border border-[#E4E4E4] rounded-[10px] bg-white p-4 cursor-pointer hover:border-[#155BE9] transition-colors ${
                      selectedAnswerId === answer.id ? 'border-[#155BE9] bg-[#155BE9]/5' : ''
                    }`}
                    onClick={() => handleAnswerSelect(currentQuestionId, answer.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-[12px] font-bold text-[#333]">{answer.label}.</span>
                        <span className="text-[12px] font-bold text-[#333]">{answer.text}</span>
                      </div>
                      <div className={`w-4 h-4 rounded-full ${
                        selectedAnswerId === answer.id ? 'bg-[#155BE9]' : 'bg-[#F5F5F5]'
                      }`}></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Show Explanation/Answer buttons */}
              <div className="flex items-center gap-2 mb-8">
                <Button
                  variant="outline"
                  className="h-[25px] px-3 text-[12px] text-[#666] bg-white border border-gray-200"
                >
                  <Eye className="w-3 h-3 mr-1" />
                  Show Explanation
                </Button>
                <Button
                  variant="outline"
                  className="h-[25px] px-3 text-[12px] text-[#666] bg-white border border-gray-200"
                >
                  <Eye className="w-3 h-3 mr-1" />
                  Show Answer
                </Button>
              </div>
            </div>
          </div>

          {/* Progress Bar and Navigation */}
          <div className="border-t border-[#E4E4E4] pt-6">
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-[14px] text-[#A4A4A4]">
                  {Math.round(((examState.currentQuestionIndex + 1) / examData.questions.length) * 100)}%
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <Checkbox 
                      checked={isMarkedForReview}
                      onCheckedChange={() => handleMarkForReview(currentQuestionId)}
                      className="w-[20px] h-[20px] bg-[#ECECEC]"
                    />
                    <span className="text-[12px] font-bold text-[#333]">Mark for review</span>
                  </div>
                </div>
              </div>
              <div className="w-full h-2 bg-[#F5F5F5] rounded-full">
                <div 
                  className="h-2 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-full transition-all duration-300"
                  style={{ width: `${((examState.currentQuestionIndex + 1) / examData.questions.length) * 100}%` }}
                ></div>
              </div>
            </div>
            
            <div className="flex justify-between">
              <Button
                onClick={handlePreviousQuestion}
                disabled={examState.currentQuestionIndex === 0}
                variant="outline"
                className="w-[100px] h-[30px] text-[12px] text-[#6B7987] border-[#EAECEF] bg-white"
              >
                Previous
              </Button>
              <Button
                onClick={examState.currentQuestionIndex === examData.questions.length - 1 ? handleSubmitExam : handleNextQuestion}
                className="w-[100px] h-[30px] text-[12px] bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
              >
                {examState.currentQuestionIndex === examData.questions.length - 1 ? 'Submit' : 'Next'}
              </Button>
            </div>
          </div>
        </div>

        {/* Right Sidebar - Exam Navigation */}
        <div className="w-[386px] border-l border-[#E4E4E4] bg-white p-6">
          <div className="mb-6">
            <h3 className="text-[14px] font-bold text-black mb-4">Exam Navigation</h3>
            
            <div className="grid grid-cols-6 gap-3">
              {examData.questions.map((_, index) => {
                const status = getQuestionStatus(index);
                let bgColor = 'bg-[#F5F5F5] text-black';
                let borderColor = '';
                
                if (status === 'answered') {
                  bgColor = 'bg-[#1CD00C]/20 text-[#12B203]';
                } else if (status === 'correct') {
                  bgColor = 'bg-[#1CD00C]/20 text-[#12B203]';
                } else if (status === 'incorrect') {
                  bgColor = 'bg-[#FF5151]/20 text-[#EF3333]';
                } else if (index === examState.currentQuestionIndex) {
                  borderColor = 'border-black border';
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleQuestionNavigation(index)}
                    className={`w-[27px] h-[27px] rounded-full text-[12px] font-medium ${bgColor} ${borderColor} hover:opacity-80 transition-opacity`}
                  >
                    {index + 1}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
