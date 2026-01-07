"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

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
  const router = useRouter();
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const canTake = hasWhoamiPermission(whoamiUser, "Assessments", "Assessment", "Take", selectedRoleId);

  const handleStartExam = () => {
    router.push(`/exam/${examId}?bookingId=${bookingId}`);
  };

  const isDisabled = disabled || !examId;

  // Don't render button if user doesn't have Take permission
  if (!canTake) {
    return null;
  }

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
