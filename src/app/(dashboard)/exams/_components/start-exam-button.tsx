"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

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
  // const startExamMutation = useStartExam();
  const router = useRouter();

  const handleStartExam = () => {
    // if (!disabled && bookingId && examId) {
    //   startExamMutation.mutate({ bookingId, examId });
    // }
    router.push(`/exam/${examId}?bookingId=${bookingId}`);
  };

  // const isLoading = startExamMutation.isPending;
  const isDisabled = disabled || !examId;

  return (
    <Button
      onClick={handleStartExam}
      disabled={isDisabled}
      size="sm"
      className={className}
    >
      Start Exam
    </Button>
  );
}
