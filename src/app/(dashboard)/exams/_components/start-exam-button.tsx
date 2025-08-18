"use client";

import { Button } from "@/components/ui/button";
import { useStartExam } from "@/hooks/use-exam-attempt";

interface StartExamButtonProps {
  examId?: string;
  bookingId?: string;
  disabled?: boolean;
  className?: string;
}

export function StartExamButton({
  examId,
  bookingId,
  disabled = false,
  className,
}: StartExamButtonProps) {
  const startExamMutation = useStartExam();

  const handleStartExam = () => {
    if (!disabled && bookingId && examId) {
      startExamMutation.mutate({ bookingId, examId });
    }
  };

  const isLoading = startExamMutation.isPending;
  const isDisabled = disabled || !bookingId || !examId || isLoading;

  return (
    <Button
      onClick={handleStartExam}
      disabled={isDisabled}
      size="sm"
      className={className}
    >
      {isLoading ? "Starting..." : "Start Exam"}
    </Button>
  );
}
