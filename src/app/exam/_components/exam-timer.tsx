"use client";

import { AlertTriangle, Clock } from "lucide-react";
import { useEffect, useState } from "react";

interface ExamTimerProps {
  timeRemaining: number; // in seconds
  onTimeExpired: () => void;
}

export function ExamTimer({ timeRemaining, onTimeExpired }: ExamTimerProps) {
  const [timeLeft, setTimeLeft] = useState(timeRemaining);

  useEffect(() => {
    setTimeLeft(timeRemaining);
  }, [timeRemaining]);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeExpired();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          onTimeExpired();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, onTimeExpired]);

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

  const getTimerColor = () => {
    if (timeLeft <= 300) return "text-red-600"; // Last 5 minutes
    if (timeLeft <= 900) return "text-orange-600"; // Last 15 minutes
    return "text-gray-700";
  };

  const getBackgroundColor = () => {
    if (timeLeft <= 300) return "bg-red-50 border-red-200"; // Last 5 minutes
    if (timeLeft <= 900) return "bg-orange-50 border-orange-200"; // Last 15 minutes
    return "bg-white border-gray-200";
  };

  return (
    <div
      className={`fixed top-4 right-4 z-50 p-3 rounded-lg border shadow-lg ${getBackgroundColor()}`}
    >
      <div className="flex items-center gap-2">
        {timeLeft <= 300 ? (
          <AlertTriangle className={`h-5 w-5 ${getTimerColor()}`} />
        ) : (
          <Clock className={`h-5 w-5 ${getTimerColor()}`} />
        )}
        <div>
          <p className="text-xs font-medium text-gray-600">Time Remaining</p>
          <p className={`text-lg font-mono font-bold ${getTimerColor()}`}>
            {formatTime(timeLeft)}
          </p>
        </div>
      </div>

      {timeLeft <= 300 && (
        <div className="mt-2 text-xs text-red-600 font-medium">
          ⚠️ Exam will auto-submit when time expires
        </div>
      )}
    </div>
  );
}
