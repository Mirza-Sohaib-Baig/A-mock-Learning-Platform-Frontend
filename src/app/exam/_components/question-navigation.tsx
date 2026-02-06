import { Button } from "@/components/ui/button";
import { Question } from "@/hooks/use-exam-state";
import { cn } from "@/lib/utils";
import { memo, useEffect, useMemo, useRef, useState } from "react";

interface QuestionNavigationProps {
  questions: Question[];
  currentIndex: number;
  onQuestionSelect: (index: number) => void;
  timeRemaining?: number; // Changed to number (seconds) instead of string
  onTimeExpired?: () => void; // Added callback for when time expires
  isReviewMode?: boolean; // Whether to show only marked questions
  hideTimer?: boolean; // Whether to hide the timer display
}

export const QuestionNavigation = memo<QuestionNavigationProps>(
  ({
    questions,
    currentIndex,
    onQuestionSelect,
    timeRemaining = 0,
    onTimeExpired,
    isReviewMode = false,
    hideTimer = false,
  }) => {
    const [timeLeft, setTimeLeft] = useState(timeRemaining);
    // Only fire onTimeExpired when we've counted down to 0 from a positive value (not on initial load with 0)
    const hasTriggeredExpired = useRef(false);
    const hadPositiveTime = useRef(timeRemaining > 0);

    // Update timeLeft when timeRemaining prop changes
    useEffect(() => {
      setTimeLeft(timeRemaining);
      if (timeRemaining > 0) hadPositiveTime.current = true;
    }, [timeRemaining]);

    // Timer countdown logic: do NOT call onTimeExpired when initially mounted with timeLeft <= 0
    // (e.g. 1-min exam when backend returns 0). Only call when countdown actually reaches 0.
    useEffect(() => {
      if (timeLeft <= 0) {
        // Only trigger if we had positive time and counted down (not initial load with 0)
        if (hadPositiveTime.current && onTimeExpired && !hasTriggeredExpired.current) {
          hasTriggeredExpired.current = true;
          onTimeExpired();
        }
        return;
      }

      const timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            if (onTimeExpired && !hasTriggeredExpired.current) {
              hasTriggeredExpired.current = true;
              onTimeExpired();
            }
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
      // In review mode, show ALL questions but disable non-marked ones
      return questions.map((question, index) => {
        const isCurrent = index === currentIndex;
        const isCompleted = question.isAnswered;
        const isRemaining = !isCompleted && !isCurrent;
        const isMarkedForReview = question.isMarkedForReview;

        // In review mode, disable questions that are not marked for review
        const isDisabled = isReviewMode && !isMarkedForReview;

        return (
          <Button
            key={question.id}
            size="icon"
            variant="outline"
            className={cn(
              "w-8 h-8 rounded-full border-2 transition-all duration-200 font-medium text-sm",
              // Disabled questions in review mode - very light gray and no hover
              isDisabled &&
                "bg-gray-50 border-gray-200 text-gray-300 cursor-not-allowed",
              // Completed questions - light green (only if accessible in review mode)
              isCompleted &&
                !isCurrent &&
                !isDisabled &&
                "bg-green-100 border-green-300 text-green-800 hover:bg-green-200",
              // Remaining questions - grayed 
              isRemaining &&
                !isDisabled &&
                "bg-gray-100 border-gray-300 text-gray-500 hover:bg-gray-150",
              // Marked for review questions - blue ring when in review mode (but not current)
              isReviewMode && isMarkedForReview && !isCurrent && 
                "ring-2 ring-blue-400 ring-offset-1",
              // Current question - black ring ALWAYS takes priority
              isCurrent && !isDisabled && "ring-2 ring-black ring-offset-1 border-black bg-white text-black shadow-sm",
              // Enable hover for non-disabled questions
              !isDisabled && "hover:scale-105"
            )}
            onClick={() => onQuestionSelect(index)}
            disabled={isDisabled}
            data-question-index={index}
            aria-label={`Go to question ${index + 1}`}
          >
            {index + 1}
          </Button>
        );
      });
    }, [questions, currentIndex, onQuestionSelect, isReviewMode]);

    return (
      <div className="h-full px-4 space-y-5">
        {/* Header Section */}
        <div className="space-y-2 flex items-center justify-between">
          <h3 className="text-lg font-semibold text-gray-900">
            Exam Navigation
          </h3>
          {!hideTimer && (
            <p
              className={`text-lg font-mono font-bold ${getTimerColor()} bg-tertiary px-3 py-1 rounded-lg`}
            >
              {formatTime(timeLeft)}
            </p>
          )}
        </div>

        {/* Questions Grid */}
        <div className="space-y-4">
          <div className="grid grid-cols-8 gap-x-10 gap-y-3">{questionButtons}</div>
        </div>
      </div>
    );
  }
);

QuestionNavigation.displayName = "QuestionNavigation";
