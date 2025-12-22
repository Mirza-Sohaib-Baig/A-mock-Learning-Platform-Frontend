"use client";

import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";
import { memo, Suspense, useCallback } from "react";

interface BeginButtonProps {
  courseName: string;
}

function BeginButtonContent({ courseName }: BeginButtonProps) {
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
}

export const BeginButton = memo<BeginButtonProps>(({ courseName }) => {
  return (
    <Suspense fallback={<Button size="lg" disabled>Loading...</Button>}>
      <BeginButtonContent courseName={courseName} />
    </Suspense>
  );
});

BeginButton.displayName = "BeginButton";
