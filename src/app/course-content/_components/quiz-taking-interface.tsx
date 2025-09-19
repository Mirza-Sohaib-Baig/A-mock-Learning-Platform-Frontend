"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { QuizQuestion } from "@/types/quiz";
import {
    ChevronLeft,
    ChevronRight
} from "lucide-react";
import { memo, useCallback, useEffect, useState } from "react";

interface QuizTakingInterfaceProps {
  questions: QuizQuestion[];
  timeLimit?: number; // in minutes
  onBackToOverview: () => void;
  onComplete: (answers: Record<string, string | string[]>, timeSpent: number) => void;
}

interface QuizState {
  currentQuestionIndex: number;
  answers: Record<string, string | string[]>; // Support both single and multiple answers
  timeRemaining: number; // in seconds
  isCompleted: boolean;
}

export const QuizTakingInterface = memo<QuizTakingInterfaceProps>(({
  questions,
  timeLimit = 30,
  onBackToOverview,
  onComplete
}) => {
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestionIndex: 0,
    answers: {},
    timeRemaining: timeLimit * 60,
    isCompleted: false
  });

  const currentQuestion = questions[quizState.currentQuestionIndex];
  const totalQuestions = questions.length;

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Check if user has answered at least one question
  const hasAnsweredAtLeastOne = useCallback(() => {
    return Object.keys(quizState.answers).length > 0 && 
           Object.values(quizState.answers).some(answer => 
             Array.isArray(answer) ? answer.length > 0 : answer !== ''
           );
  }, [quizState.answers]);

  const handleComplete = useCallback(() => {
    if (!hasAnsweredAtLeastOne()) {
      return; // Don't submit if no answers provided
    }
    const timeSpent = (timeLimit * 60) - quizState.timeRemaining;
    setQuizState(prev => ({ ...prev, isCompleted: true }));
    onComplete(quizState.answers, timeSpent);
  }, [onComplete, quizState.answers, quizState.timeRemaining, timeLimit, hasAnsweredAtLeastOne]);

  // Timer effect
  useEffect(() => {
    if (quizState.isCompleted) return;
    
    if (quizState.timeRemaining <= 0) {
      handleComplete();
      return;
    }

    const timer = setInterval(() => {
      setQuizState(prev => ({
        ...prev,
        timeRemaining: prev.timeRemaining - 1
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, [quizState.timeRemaining, quizState.isCompleted, handleComplete]);

  const handleAnswerChange = useCallback((answer: string) => {
    if (!currentQuestion?.id) return;
    
    setQuizState(prev => ({
      ...prev,
      answers: {
        ...prev.answers,
        [currentQuestion.id]: answer
      }
    }));
  }, [currentQuestion?.id]);

  const handleMultipleAnswerChange = useCallback((optionKey: string, checked: boolean) => {
    if (!currentQuestion?.id) return;
    
    setQuizState(prev => {
      const currentAnswers = prev.answers[currentQuestion.id] as string[] || [];
      let newAnswers: string[];
      
      if (checked) {
        // Add the answer if it's not already selected (prevent duplicates)
        if (!currentAnswers.includes(optionKey)) {
          newAnswers = [...currentAnswers, optionKey];
        } else {
          newAnswers = currentAnswers; // No change if already selected
        }
      } else {
        // Remove the answer if it's selected
        newAnswers = currentAnswers.filter(answer => answer !== optionKey);
      }
      
      return {
        ...prev,
        answers: {
          ...prev.answers,
          [currentQuestion.id]: newAnswers
        }
      };
    });
  }, [currentQuestion?.id]);

  const handleQuestionNavigation = useCallback((index: number) => {
    setQuizState(prev => ({
      ...prev,
      currentQuestionIndex: index
    }));
  }, []);

  const handlePrevious = useCallback(() => {
    if (quizState.currentQuestionIndex > 0) {
      setQuizState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex - 1
      }));
    }
  }, [quizState.currentQuestionIndex]);

  const handleNext = useCallback(() => {
    if (quizState.currentQuestionIndex < totalQuestions - 1) {
      setQuizState(prev => ({
        ...prev,
        currentQuestionIndex: prev.currentQuestionIndex + 1
      }));
    }
  }, [quizState.currentQuestionIndex, totalQuestions]);


  const getQuestionStatus = useCallback((index: number) => {
    const question = questions[index];
    if (!question?.id) return 'unanswered';
    
    const answer = quizState.answers[question.id];
    
    if (index === quizState.currentQuestionIndex) return 'current';
    
    // Check if question has an answer (single string or non-empty array)
    const hasAnswer = answer && (
      typeof answer === 'string' ? answer !== '' : 
      Array.isArray(answer) ? answer.length > 0 : false
    );
    
    if (hasAnswer) return 'answered';
    return 'unanswered';
  }, [questions, quizState.currentQuestionIndex, quizState.answers]);

  // Helper function to check if a question has multiple correct answers
  const hasMultipleCorrectAnswers = useCallback((question: QuizQuestion): boolean => {
    if (!question.correctAnswer?.answer) return false;
    return Array.isArray(question.correctAnswer.answer) && question.correctAnswer.answer.length > 1;
  }, []);

  const getInstructionText = useCallback((question: QuizQuestion): string => {
    switch (question.questionType) {
      case "multiple_choice":
        return hasMultipleCorrectAnswers(question) ? "Choose all correct options" : "Choose one option";
      case "true_false":
        return "Choose True or False";
      case "essay":
        return "Write your essay answer";
      case "short_answer":
        return "Enter your answer";
      case "fill_in_the_blank":
        return "Fill in the blank";
      default:
        return hasMultipleCorrectAnswers(question) ? "Choose all correct options" : "Choose one option";
    }
  }, [hasMultipleCorrectAnswers]);

  // Early return if no questions or current question is undefined
  if (!questions || questions.length === 0 || !currentQuestion) {
    return (
      <div className="flex-1 bg-white flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">No questions available for this quiz.</p>
          <Button onClick={onBackToOverview} className="mt-4" variant="outline">
            Back to Overview
          </Button>
        </div>
      </div>
    );
  }

  const renderQuestion = useCallback(() => {
    if (!currentQuestion) {
      console.log("No current question found");
      return <p>No question available</p>;
    }

    console.log("Rendering question:", currentQuestion);

    switch (currentQuestion.questionType) {
      case "multiple_choice":
        if (!currentQuestion.options || Object.keys(currentQuestion.options).length === 0) {
          console.log("No options found for question:", currentQuestion);
          return <p>No options available for this question</p>;
        }
        
        const isMultipleChoice = hasMultipleCorrectAnswers(currentQuestion);
        const currentAnswer = quizState.answers[currentQuestion.id];
        
        if (isMultipleChoice) {
          // Use checkboxes for multiple correct answers
          const selectedAnswers = Array.isArray(currentAnswer) ? currentAnswer : [];
          
          return (
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(currentQuestion.options).map(([optionKey, optionValue]) => {
                const isSelected = selectedAnswers.includes(optionKey);
                return (
                  <div
                    key={optionKey}
                    className={cn(
                      "flex items-center space-x-3 p-4 rounded-lg border transition-all duration-200 cursor-pointer",
                      isSelected
                        ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20 shadow-sm"
                        : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/50"
                    )}
                  >
                    <Checkbox
                      checked={isSelected}
                      onCheckedChange={(checked) => handleMultipleAnswerChange(optionKey, checked as boolean)}
                      id={optionKey}
                      className="shrink-0"
                    />
                    <Label
                      className={cn(
                        "font-mono flex-1 cursor-pointer text-sm leading-relaxed",
                        isSelected
                          ? "text-blue-900 font-medium" 
                          : "text-gray-700"
                      )}
                      htmlFor={optionKey}
                    >
                      {optionValue}
                    </Label>
                  </div>
                );
              })}
            </div>
          );
        } else {
          // Use radio buttons for single correct answer
          return (
            <RadioGroup
              value={typeof currentAnswer === 'string' ? currentAnswer : ""}
              onValueChange={handleAnswerChange}
              className="grid grid-cols-2 gap-4"
            >
              {Object.entries(currentQuestion.options).map(([optionKey, optionValue]) => (
                <div
                  key={optionKey}
                  className={cn(
                    "flex items-center space-x-3 p-4 rounded-lg border transition-all duration-200 cursor-pointer",
                    currentAnswer === optionKey
                      ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20 shadow-sm"
                      : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/50"
                  )}
                >
                  <RadioGroupItem value={optionKey} id={optionKey} className="shrink-0" />
                  <Label
                    className={cn(
                      "font-mono flex-1 cursor-pointer text-sm leading-relaxed",
                      currentAnswer === optionKey 
                        ? "text-blue-900 font-medium" 
                        : "text-gray-700"
                    )}
                    htmlFor={optionKey}
                  >
                    {optionValue}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          );
        }

      case "true_false":
        // For true/false questions, we provide default options
        const trueFalseOptions = {
          "true": "True",
          "false": "False"
        };
        
        return (
          <RadioGroup
            value={typeof quizState.answers[currentQuestion.id] === 'string' ? quizState.answers[currentQuestion.id] as string : ""}
            onValueChange={handleAnswerChange}
            className="grid grid-cols-2 gap-4"
          >
            {Object.entries(trueFalseOptions).map(([optionKey, optionValue]) => (
              <div
                key={optionKey}
                className={cn(
                  "flex items-center space-x-3 p-4 rounded-lg border transition-all duration-200 cursor-pointer",
                  (typeof quizState.answers[currentQuestion.id] === 'string' ? quizState.answers[currentQuestion.id] as string : "") === optionKey
                    ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20 shadow-sm"
                    : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/50"
                )}
              >
                <RadioGroupItem value={optionKey} id={optionKey} className="shrink-0" />
                <Label
                  className={cn(
                    "font-mono flex-1 cursor-pointer text-sm leading-relaxed",
                    (typeof quizState.answers[currentQuestion.id] === 'string' ? quizState.answers[currentQuestion.id] as string : "") === optionKey 
                      ? "text-blue-900 font-medium" 
                      : "text-gray-700"
                  )}
                  htmlFor={optionKey}
                >
                  {optionValue}
                </Label>
              </div>
            ))}
          </RadioGroup>
        );

      case "short_answer":
      case "essay":
        return (
          <textarea
            value={typeof quizState.answers[currentQuestion.id] === 'string' ? quizState.answers[currentQuestion.id] as string : ""}
            onChange={(e) => handleAnswerChange(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-lg resize-none"
            rows={currentQuestion.questionType === "essay" ? 6 : 3}
            placeholder={`Enter your ${currentQuestion.questionType === "essay" ? "essay" : "answer"} here...`}
          />
        );

      case "fill_in_the_blank":
        return (
          <div className="space-y-4">
            <p className="text-sm text-gray-700 mb-4">{currentQuestion.questionText}</p>
            <input
              type="text"
              value={typeof quizState.answers[currentQuestion.id] === 'string' ? quizState.answers[currentQuestion.id] as string : ""}
              onChange={(e) => handleAnswerChange(e.target.value)}
              className="w-full p-3 border border-gray-300 rounded-lg"
              placeholder="Enter your answer..."
            />
          </div>
        );

      default:
        console.log("Unsupported question type:", currentQuestion.questionType);
        return (
          <div className="space-y-4">
            <p className="text-gray-600">Question type "{currentQuestion.questionType}" is not supported yet.</p>
            <p className="text-sm text-gray-500">Question: {currentQuestion.questionText}</p>
            {currentQuestion.options && Object.keys(currentQuestion.options).length > 0 && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Available options:</p>
                <ul className="list-disc list-inside space-y-1">
                  {Object.entries(currentQuestion.options).map(([optionKey, optionValue]) => (
                    <li key={optionKey} className="text-sm text-gray-600">{optionValue}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        );
    }
  }, [currentQuestion, quizState.answers, handleAnswerChange]);

  return (
    <div className="h-full bg-[#bd] flex w-full">
      {/* Timer Display */}
      <div className="absolute top-4 right-[320px]">
        <div className="w-[78px] h-[35px] border border-black/10 bg-[#929292] rounded-[10px] flex items-center justify-center">
          <div className="text-[20px] font-bold text-[#666]">
            {formatTime(quizState.timeRemaining)}
          </div>
        </div>
      </div>

      {/* Main Content Area - Takes most of the space */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Question Area */}
        <div className="flex-1 p-6 flex flex-col">
          <div className="flex-1">
            <div className="max-w-none">
              {/* Question */}
              <div className="mb-6">
                <h2 className="text-[16px] font-bold text-black mb-2">
                  Q{quizState.currentQuestionIndex + 1}: {currentQuestion?.questionText}
                </h2>
                <p className="text-[14px] text-[#666] mb-6">
                  {getInstructionText(currentQuestion || { questionType: "multiple_choice" } as QuizQuestion)}
                </p>
              </div>

              {/* Answer Options */}
              <div className="mb-8">
                {renderQuestion()}
              </div>

            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex justify-between items-center pt-6 border-t border-gray-200">
            <Button
              onClick={handlePrevious}
              disabled={quizState.currentQuestionIndex === 0}
              variant="outline"
              className="flex items-center gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>

            <div className="flex flex-col items-end gap-2">
              {quizState.currentQuestionIndex === totalQuestions - 1 ? (
                <>
                  {!hasAnsweredAtLeastOne() && (
                    <p className="text-xs text-red-500 text-right">
                      Please answer at least one question before submitting
                    </p>
                  )}
                  <Button
                    onClick={handleComplete}
                    disabled={!hasAnsweredAtLeastOne()}
                    className={cn(
                      "transition-all duration-200",
                      hasAnsweredAtLeastOne()
                        ? "bg-green-600 hover:bg-green-700"
                        : "bg-gray-300 cursor-not-allowed"
                    )}
                  >
                    Submit Quiz
                  </Button>
                </>
              ) : (
                <Button
                  onClick={handleNext}
                  className="flex items-center gap-2"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right Sidebar - Quiz Navigation (Fixed width) */}
      <div className="w-[300px] border-l border-[#E4E4E4] bg-white p-4 flex-shrink-0">
        <div className="mb-6">
          <h3 className="text-[14px] font-bold text-black mb-4">Quiz Navigation</h3>
          
          <div className="grid grid-cols-5 gap-2">
            {questions.map((_, index) => {
              const status = getQuestionStatus(index);
              let bgColor = 'bg-[#F5F5F5] text-black';
              let borderColor = '';
              
              if (status === 'answered') {
                bgColor = 'bg-[#1CD00C]/20 text-[#12B203]';
              } else if (status === 'current') {
                borderColor = 'border-black border';
              }

              return (
                <button
                  key={index}
                  onClick={() => handleQuestionNavigation(index)}
                  className={`w-[40px] h-[40px] rounded-full text-[12px] font-medium ${bgColor} ${borderColor} hover:opacity-80 transition-opacity`}
                >
                  {index + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Back to Overview Button */}
        <Button
          onClick={onBackToOverview}
          variant="outline"
          className="w-full"
        >
          Back to Overview
        </Button>
      </div>
    </div>
  );
});

QuizTakingInterface.displayName = "QuizTakingInterface"; 