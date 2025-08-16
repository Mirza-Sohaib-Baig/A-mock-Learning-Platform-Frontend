"use client";

import { Button } from "@/components/ui/button";
import { useRouter } from "next/navigation";

export function StartExamButton({ examId }: { examId: string }) {
  const router = useRouter();

  const handleStartExam = () => {
    router.push(`/exam?examId=${examId}`);
  };

  return <Button onClick={handleStartExam}>Start Exam</Button>;
}
