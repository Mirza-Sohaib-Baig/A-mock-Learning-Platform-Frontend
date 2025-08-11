"use client";

import { Button } from "@/components/ui/button";
import { useRouter, useSearchParams } from "next/navigation";

export function BeginButton({ courseName }: { courseName: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const examId = searchParams.get("examId");

  return (
    <Button
      size="lg"
      onClick={() => router.replace(`/exam/${examId}?course=${courseName}`)}
    >
      Begin
    </Button>
  );
}
