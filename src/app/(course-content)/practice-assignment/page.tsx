"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Clock, FileText, Target, RotateCcw, Brain, CheckCircle2, ChevronLeft, LogOut, Sun, Moon, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from '@/components/ui/checkbox';
import { mockPracticeAssignmentData } from '@/constants/practice-assignment-mock-data';
import { ExamState, ExamResult } from '@/types/practice-assignment';

const assessmentStats = [
  {
    icon: Clock,
    value: "30 minutes",
    label: "Duration",
    bgColor: "bg-blue-50",
    iconColor: "from-[#155BE9] to-[#BD23EF]",
  },
  {
    icon: FileText,
    value: "4",
    label: "Questions",
    bgColor: "bg-[#DCFCE7]",
    iconColor: "text-[#16A34A]",
  },
  {
    icon: Target,
    value: "4",
    label: "Max. Marks",
    bgColor: "bg-[#FFEDD5]",
    iconColor: "text-[#EA5A0F]",
  },
  {
    icon: Target,
    value: "70%",
    label: "Passing Score",
    bgColor: "bg-[#F3E8FF]",
    iconColor: "text-[#9333EA]",
  },
  {
    icon: RotateCcw,
    value: "Unlimited",
    label: "No. of Attempts",
    bgColor: "bg-[#C9F8F2]",
    iconColor: "text-[#16B4A2]",
  },
];

const importantInstructions = [
  "Ensure you have a stable internet connection before starting",
  "Read each question carefully before selecting your answer",
  "You can navigate between questions using Previous/Next buttons",
  "Your progress will be saved automatically",
  "Submit your exam only when you are confident with all answers",
  "You can not retake the exam immediately after submission",
  "There is no negative marking & you need to score at least 70 % to pass the exam.",
  "After completing the exam you will have a Performance Report",
];

const examTips = [
  {
    icon: Clock,
    title: "Time Management",
    description: "Read each question carefully but don't spend too much time on one question. You can always come back to it.",
  },
  {
    icon: Brain,
    title: "Think Logically",
    description: "Use your understanding of the concepts rather than trying to memorize everything.",
  },
  {
    icon: Target,
    title: "Process of Elimination",
    description: "Eliminate obviously wrong answers first. This increases your chances of getting the right answer.",
  },
  {
    icon: CheckCircle2,
    title: "Double Check",
    description: "Before moving to the next question, review your answer to make sure it makes sense.",
  },
];

export default function PracticeAssignmentPage() {
  const [examStarted, setExamStarted] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const [examResult, setExamResult] = useState<ExamResult | null>(null);
  
  const examData = mockPracticeAssignmentData;
  
  const [examState, setExamState] = useState<ExamState>({
    currentQuestionIndex: 0,
    selectedAnswers: {},
    markedForReview: new Set(),
    timeRemaining: examData.duration * 60,
    isCompleted: false,
  });

  // Timer effect
  useEffect(() => {
    if (!examStarted || examState.isCompleted || showResult) return;
    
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
  }, [examStarted, examState.timeRemaining, examState.isCompleted, showResult]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleBeginExam = () => {
    setExamStarted(true);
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

  const handleNext = () => {
    if (examState.currentQuestionIndex < examData.questions.length - 1) {
      setExamState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1
      }));
    }
  };

  const handlePrevious = () => {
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

  const handleBackToCourse = () => {
    setExamStarted(false);
    setShowResult(false);
    setExamResult(null);
    setExamState({
      currentQuestionIndex: 0,
      selectedAnswers: {},
      markedForReview: new Set(),
      timeRemaining: examData.duration * 60,
      isCompleted: false,
    });
  };

  // Show result screen
  if (showResult && examResult) {
    return (
      <div className="min-h-screen bg-white">
        {/* Header */}
        <div className="h-[68px] border-b border-[#E4E4E4] bg-white flex items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleBackToCourse}
              className="flex items-center gap-2 text-[#7D7D7D] text-sm hover:text-black"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Practice Assignment
            </button>
            <div className="text-[16px] font-bold text-black">
              {examData.title}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <Sun className="w-4 h-4 text-[#333]" />
              <Moon className="w-4 h-4 text-[#333]" />
            </div>
            <div className="w-[33px] h-[33px] rounded-full bg-[#D9D9D9]"></div>
          </div>
        </div>

        {/* Result Content */}
        <div className="p-8 max-w-4xl mx-auto">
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
              onClick={handleBackToCourse}
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
            >
              Back to Course
            </Button>
            <Button 
              onClick={handleBeginExam}
              variant="outline"
              className="border-[#0C5FED] text-[#0C5FED] hover:bg-[#0C5FED]/10"
            >
              Retake Exam
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Show exam interface
  if (examStarted) {
    const currentQuestion = examData.questions[examState.currentQuestionIndex];
    const currentQuestionId = currentQuestion?.id;
    const selectedAnswerId = examState.selectedAnswers[currentQuestionId];
    const isMarkedForReview = examState.markedForReview.has(currentQuestionId);

    return (
      <div className="min-h-screen bg-white flex">
        {/* Sidebar */}
        <div className="w-[243px] bg-[#F4F6F8] min-h-screen">
          {/* Logo */}
          <div className="p-6">
            <div className="text-lg font-bold text-black">STELLAR</div>
          </div>

          {/* Back to Courses */}
          <div className="px-3 mb-6">
            <button 
              onClick={handleBackToCourse}
              className="w-full flex items-center gap-3 p-3 rounded-md text-[#7D7D7D] text-sm hover:bg-white/50"
            >
              <ChevronLeft className="w-4 h-4" />
              Back to Courses
            </button>
          </div>

          {/* Course Content */}
          <div className="px-3 mb-6">
            <div className="text-sm text-black mb-4">Course Content</div>
            
            {/* Module Introduction */}
            <div className="mb-3">
              <div className="bg-[#F4F6F8] rounded-md p-3 text-[#7D7D7D] text-xs">
                Module-Introduction to python
              </div>
            </div>

            {/* Current Lesson */}
            <div className="mb-3">
              <div className="bg-[#232731] rounded-md p-3 text-white text-xs ml-2">
                Lesson-Introduction
              </div>
            </div>

            {/* Practice Assignment - Active */}
            <div className="mb-3">
              <div className="bg-white rounded-md border-b-[3px] border-[#155BE9] p-3 ml-2">
                <div className="text-black text-xs font-medium mb-1">Practice Assignment:</div>
                <div className="text-[#7D7D7D] text-xs">Exam Questions .json</div>
                <div className="text-[#7D7D7D] text-xs mt-1">18 minutes</div>
              </div>
            </div>
          </div>

          {/* Log Out */}
          <div className="absolute bottom-6 left-6">
            <button className="flex items-center gap-2 text-[#7D7D7D] text-xs">
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="h-[68px] border-b border-[#E4E4E4] bg-white flex items-center justify-between px-6">
            <div className="text-[16px] font-bold text-black">
              {examData.title}
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <Sun className="w-4 h-4 text-[#333]" />
                <Moon className="w-4 h-4 text-[#333]" />
              </div>
              <div className="w-[33px] h-[33px] rounded-full bg-[#D9D9D9]"></div>
            </div>
          </div>

          {/* Timer */}
          <div className="absolute top-[78px] right-[408px]">
            <div className="w-[78px] h-[35px] border border-black/10 bg-[#929292] rounded-[10px] flex items-center justify-center">
              <div className="text-[20px] font-bold text-[#666]">
                {formatTime(examState.timeRemaining)}
              </div>
            </div>
          </div>

          {/* Question Content */}
          <div className="flex-1 flex">
            {/* Question Area */}
            <div className="flex-1 p-6">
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

              {/* Progress Bar and Navigation */}
              <div className="fixed bottom-0 left-[243px] right-[386px] bg-white border-t border-[#E4E4E4] p-6">
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-[14px] text-[#A4A4A4]">
                      {Math.round((examState.currentQuestionIndex / examData.questions.length) * 100)}%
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
                    onClick={handlePrevious}
                    disabled={examState.currentQuestionIndex === 0}
                    variant="outline"
                    className="w-[100px] h-[30px] text-[12px] text-[#6B7987] border-[#EAECEF] bg-white"
                  >
                    Previous
                  </Button>
                  <Button
                    onClick={examState.currentQuestionIndex === examData.questions.length - 1 ? handleSubmitExam : handleNext}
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
      </div>
    );
  }

  // Show initial overview page
  return (
    <div className="min-h-screen bg-white p-6">
      {/* Assessment Overview */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-black mb-6">Assessment Overview</h2>

        <div className="bg-white border border-[#E4E4E4] rounded-lg p-6">
          <div className="flex items-center gap-10">
            {assessmentStats.map((stat, index) => (
              <div key={index} className="flex items-center gap-4">
                <div className={`w-[50px] h-[50px] rounded-full ${stat.bgColor} flex items-center justify-center`}>
                  {stat.icon === Clock && stat.iconColor.includes('from-') ? (
                    <div className="w-5 h-5 bg-gradient-to-br from-[#155BE9] to-[#BD23EF] rounded-full opacity-85 flex items-center justify-center">
                      <Clock className="w-3 h-3 text-white" />
                    </div>
                  ) : (
                    <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
                  )}
                </div>
                <div>
                  <div className="text-sm font-semibold text-black">{stat.value}</div>
                  <div className="text-xs text-[#666666]">{stat.label}</div>
                </div>
                {index < assessmentStats.length - 1 && (
                  <div className="w-px h-[51px] bg-[#DADADA]" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Important Instructions */}
        <div>
          <h3 className="text-sm font-semibold text-black mb-6">Important Instructions</h3>
          <div className="bg-white border border-[#E4E4E4] rounded-lg p-8">
            <div className="space-y-4">
              {importantInstructions.map((instruction, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="mt-1">
                    <svg className="w-3.5 h-2.5" viewBox="0 0 14 11" fill="none">
                      <path d="M12.0237 0.701727L4.87917 8.14678L1.71767 4.85228C1.31937 4.43723 0.697025 4.43723 0.298725 4.85228C-0.099575 5.26734 -0.099575 5.91586 0.298725 6.33091L4.15726 10.3518C4.35641 10.5593 4.60534 10.6631 4.85428 10.6631C5.10322 10.6631 5.37705 10.5593 5.55131 10.3518L13.3679 2.2063C13.7662 1.79125 13.7662 1.14272 13.3679 0.727668C13.0443 0.312613 12.3971 0.312613 12.0237 0.701727Z" fill="url(#paint0_linear)" fillOpacity="0.85"/>
                      <defs>
                        <linearGradient id="paint0_linear" x1="-1.04587e-07" y1="1.56176" x2="-1.415" y2="19.6946" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#155BE9"/>
                          <stop offset="1" stopColor="#BD23EF"/>
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <p className="text-xs text-[#666666] leading-relaxed">{instruction}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* General Exam Tips */}
        <div>
          <h3 className="text-sm font-semibold text-black mb-6">General Exam Tips</h3>
          <div className="bg-white border border-[#E4E4E4] rounded-lg p-8">
            <div className="space-y-6">
              {examTips.map((tip, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="w-[41px] h-[41px] rounded-[12px] bg-gradient-to-br from-[#155BE9]/10 to-[#BD23EF]/10 flex items-center justify-center flex-shrink-0">
                    <div className="w-5 h-5 bg-gradient-to-br from-[#155BE9] to-[#BD23EF] opacity-85 rounded-full flex items-center justify-center">
                      <tip.icon className="w-3 h-3 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-black mb-1">{tip.title}</h4>
                    <p className="text-xs text-[#666666] leading-[14px]">{tip.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      <div className="flex justify-between items-center mt-8 pt-6">
        <Button variant="outline" className="w-[100px] h-[30px] text-xs text-[#6B7987] border-[#EAECEF] bg-white rounded-md">
          Previous
        </Button>
        <Button
          onClick={handleBeginExam}
          className="w-[100px] h-[30px] text-xs bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white rounded-md"
        >
          Begin
        </Button>
      </div>
    </div>
  );
}
