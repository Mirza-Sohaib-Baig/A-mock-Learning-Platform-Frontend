"use client";

import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { memo, useCallback } from "react";

interface BeginButtonProps {
  courseName: string;
}

export const BeginButton = memo<BeginButtonProps>(({ courseName }) => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const examId = searchParams.get("examId");

  const handleBeginExam = useCallback(() => {
    if (examId) {
      router.push(
        `/exam/${examId}?course=${encodeURIComponent(courseName)}&begin=true`
      );
    }
  }, [router, examId, courseName]);

  return (
    <Button size="lg" onClick={handleBeginExam} disabled={!examId}>
      Begin
    </Button>
  );
});

BeginButton.displayName = "BeginButton";
