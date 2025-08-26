"use client";

import { ExamSummary } from "@/components/exam-summary";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { useStartExam } from "@/hooks/use-exam-attempt";
import { useExamSummary } from "@/hooks/use-exam-summary";
import { AlertCircle, Brain, CheckCircle2, Clock, Target } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { use } from "react";

interface ExamPageProps {
  params: Promise<{
    examId: string;
  }>;
}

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
    description:
      "Read each question carefully but don't spend too much time on one question. You can always come back to it.",
  },
  {
    icon: Brain,
    title: "Think Logically",
    description:
      "Use your understanding of the concepts rather than trying to memorize everything.",
  },
  {
    icon: Target,
    title: "Process of Elimination",
    description:
      "Eliminate obviously wrong answers first. This increases your chances of getting the right answer.",
  },
  {
    icon: CheckCircle2,
    title: "Double Check",
    description:
      "Before moving to the next question, review your answer to make sure it makes sense.",
  },
];

export default function ExamPage({ params }: ExamPageProps) {
  const { examId } = use(params);
  const { data: examSummary, isLoading, error } = useExamSummary(examId);
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("bookingId")?.toString() || "";
  const startExamMutation = useStartExam();

  const handleStartExam = () => {
    if (bookingId && examId) {
      startExamMutation.mutate({ bookingId, examId });
    }
  };

  if (error || !examSummary) {
    return (
      <div className="flex flex-col gap-5 min-h-[calc(100vh-10rem)] mt-10">
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Failed to load exam details</AlertTitle>
          <AlertDescription>
            Please try again or contact support if the problem persists.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5 min-h-[calc(100vh-10rem)]">
      <ExamSummary
        duration={`${examSummary?.duration} minutes`}
        problems={examSummary?.totalQuestions.toString()}
        maxMarks={examSummary?.totalExamScore.toString()}
        passingScore={`${examSummary?.passingScore}%`}
        attempts={examSummary?.maxAttempts.toString()}
        isLoading={isLoading}
      />
      {/* exam instructions and tips */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 flex-1">
        {/* Important Instructions */}
        <div>
          <h3 className="text-sm font-semibold text-black mb-4">
            Important Instructions
          </h3>
          <div className="bg-white border border-[#E4E4E4] rounded-lg p-8">
            <div className="space-y-4">
              {importantInstructions.map((instruction, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="mt-1">
                    <svg
                      className="w-3.5 h-2.5"
                      viewBox="0 0 14 11"
                      fill="none"
                    >
                      <path
                        d="M12.0237 0.701727L4.87917 8.14678L1.71767 4.85228C1.31937 4.43723 0.697025 4.43723 0.298725 4.85228C-0.099575 5.26734 -0.099575 5.91586 0.298725 6.33091L4.15726 10.3518C4.35641 10.5593 4.60534 10.6631 4.85428 10.6631C5.10322 10.6631 5.37705 10.5593 5.55131 10.3518L13.3679 2.2063C13.7662 1.79125 13.7662 1.14272 13.3679 0.727668C13.0443 0.312613 12.3971 0.312613 12.0237 0.701727Z"
                        fill="url(#paint0_linear)"
                        fillOpacity="0.85"
                      />
                      <defs>
                        <linearGradient
                          id="paint0_linear"
                          x1="-1.04587e-07"
                          y1="1.56176"
                          x2="-1.415"
                          y2="19.6946"
                          gradientUnits="userSpaceOnUse"
                        >
                          <stop stopColor="#155BE9" />
                          <stop offset="1" stopColor="#BD23EF" />
                        </linearGradient>
                      </defs>
                    </svg>
                  </div>
                  <p className="text-xs text-[#666666] leading-relaxed">
                    {instruction}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
        {/* General Exam Tips */}
        <div>
          <h3 className="text-sm font-semibold text-black mb-4">
            General Exam Tips
          </h3>
          <div className="bg-white border border-[#E4E4E4] rounded-lg p-8">
            <div className="space-y-6">
              {examTips.map((tip, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="w-[41px] h-[41px] rounded-[12px] bg-gradient-to-br from-[#155BE9]/10 to-[#BD23EF]/10 flex items-center justify-center flex-shrink-0">
                    <div className="w-5 h-5 flex items-center justify-center">
                      <tip.icon className="size-4 text-primary" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-black mb-1">
                      {tip.title}
                    </h4>
                    <p className="text-xs text-[#666666] leading-[14px]">
                      {tip.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      {/* action buttons */}
      <div className="flex justify-between items-center mt-auto">
        <Button variant="outline">Previous</Button>
        <Button
          className="w-23"
          disabled={!bookingId || !examId || startExamMutation.isPending}
          onClick={handleStartExam}
          title="Start you exam"
        >
          {startExamMutation.isPending ? "Starting..." : "Begin"}
        </Button>
      </div>
    </div>
  );
}
