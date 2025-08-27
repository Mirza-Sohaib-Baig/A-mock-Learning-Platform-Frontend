import { Button } from "@/components/ui/button";
import { Question } from "@/hooks/use-exam-state";
import { cn } from "@/lib/utils";
import { memo, useEffect, useMemo, useState } from "react";

interface QuestionNavigationProps {
  questions: Question[];
  currentIndex: number;
  onQuestionSelect: (index: number) => void;
  timeRemaining?: number; // Changed to number (seconds) instead of string
  onTimeExpired?: () => void; // Added callback for when time expires
}

export const QuestionNavigation = memo<QuestionNavigationProps>(
  ({
    questions,
    currentIndex,
    onQuestionSelect,
    timeRemaining = 0,
    onTimeExpired,
  }) => {
    const [timeLeft, setTimeLeft] = useState(timeRemaining);

    // Update timeLeft when timeRemaining prop changes
    useEffect(() => {
      setTimeLeft(timeRemaining);
    }, [timeRemaining]);

    // Timer countdown logic
    useEffect(() => {
      if (timeLeft <= 0) {
        onTimeExpired?.();
        return;
      }

      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            onTimeExpired?.();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }, [timeLeft, onTimeExpired]);

    // Format time display
    const formatTime = (seconds: number): string => {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const secs = seconds % 60;

      if (hours > 0) {
        return `${hours.toString().padStart(2, "0")}:${minutes
          .toString()
          .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
      }
      return `${minutes.toString().padStart(2, "0")}:${secs
        .toString()
        .padStart(2, "0")}`;
    };

    // Get timer styling based on remaining time
    const getTimerColor = () => {
      if (timeLeft <= 300) return "text-red-600"; // Last 5 minutes
      if (timeLeft <= 900) return "text-orange-600"; // Last 15 minutes
      return "text-gray-700";
    };

    const getTimerBackground = () => {
      if (timeLeft <= 300) return "bg-red-50 border-red-200"; // Last 5 minutes
      if (timeLeft <= 900) return "bg-orange-50 border-orange-200"; // Last 15 minutes
      return "bg-white border-gray-200";
    };

    const questionButtons = useMemo(() => {
      return questions.map((question, index) => {
        const isCurrent = index === currentIndex;
        const isCompleted = question.isAnswered;
        const isRemaining = !isCompleted && !isCurrent;

        return (
          <Button
            key={question.id}
            size="icon"
            variant="outline"
            className={cn(
              "w-10 h-10 rounded-full border-2 transition-all duration-200 hover:scale-105 font-medium",
              // Current question - black border
              isCurrent && "border-black bg-white text-black shadow-sm",
              // Completed questions - light green
              isCompleted &&
                !isCurrent &&
                "bg-green-100 border-green-300 text-green-800 hover:bg-green-200",
              // Remaining questions - grayed disabled
              isRemaining &&
                "bg-gray-100 border-gray-300 text-gray-500 hover:bg-gray-150"
            )}
            onClick={() => onQuestionSelect(index)}
            disabled={false} // Allow navigation to all questions
            data-question-index={index}
            aria-label={`Go to question ${index + 1}`}
          >
            {index + 1}
          </Button>
        );
      });
    }, [questions, currentIndex, onQuestionSelect]);

    return (
      <div className="h-full px-4 space-y-6">
        {/* Header Section */}
        <div className="space-y-2 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Exam Navigation
          </h3>
          <p
            className={`text-lg font-mono font-bold ${getTimerColor()} bg-tertiary px-3 py-1 rounded-lg`}
          >
            {formatTime(timeLeft)}
          </p>
        </div>

        {/* Questions Grid */}
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">{questionButtons}</div>
        </div>
      </div>
    );
  }
);

QuestionNavigation.displayName = "QuestionNavigation";
