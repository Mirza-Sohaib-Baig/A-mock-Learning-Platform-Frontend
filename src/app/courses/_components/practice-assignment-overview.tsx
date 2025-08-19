"use client";

import React, { useState } from 'react';
import { Clock, FileText, Target, RotateCcw, Brain, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PracticeAssignmentExam } from './practice-assignment-exam';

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

interface PracticeAssignmentOverviewProps {
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
}

export function PracticeAssignmentOverview({
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
}: PracticeAssignmentOverviewProps) {
  const [examStarted, setExamStarted] = useState(false);

  const handleBeginExam = () => {
    setExamStarted(true);
  };

  const handleBackToOverview = () => {
    setExamStarted(false);
  };

  // Show exam interface when exam is started
  if (examStarted) {
    return (
      <PracticeAssignmentExam
        onBackToOverview={handleBackToOverview}
        onNext={onNext}
        onPrevious={onPrevious}
        canGoNext={canGoNext}
        canGoPrevious={canGoPrevious}
      />
    );
  }

  // Show overview page
  return (
    <div className="h-full bg-white p-6 flex flex-col">
      {/* Assessment Overview */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-black mb-6">Assessment Overview</h2>
        
        <div className="bg-white border border-[#E4E4E4] rounded-lg p-6">
          <div className="flex items-center justify-between">
            {assessmentStats.map((stat, index) => (
              <div key={index} className="flex items-center gap-4 flex-1">
                <div className={`w-[50px] h-[50px] rounded-full ${stat.bgColor} flex items-center justify-center flex-shrink-0`}>
                  {stat.icon === Clock && stat.iconColor.includes('from-') ? (
                    <div className="w-5 h-5 bg-gradient-to-br from-[#155BE9] to-[#BD23EF] rounded-full opacity-85 flex items-center justify-center">
                      <Clock className="w-3 h-3 text-white" />
                    </div>
                  ) : (
                    <stat.icon className={`w-5 h-5 ${stat.iconColor}`} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-black truncate">{stat.value}</div>
                  <div className="text-xs text-[#666666] truncate">{stat.label}</div>
                </div>
                {index < assessmentStats.length - 1 && (
                  <div className="w-px h-[51px] bg-[#DADADA] mx-4 flex-shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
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
        <Button 
          variant="outline" 
          className="w-[100px] h-[30px] text-xs text-[#6B7987] border-[#EAECEF] bg-white rounded-md"
          onClick={onPrevious}
          disabled={!canGoPrevious}
        >
          Previous
        </Button>
        <Button 
          className="w-[100px] h-[30px] text-xs bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white rounded-md"
          onClick={handleBeginExam}
        >
          Begin
        </Button>
      </div>
    </div>
  );
}
