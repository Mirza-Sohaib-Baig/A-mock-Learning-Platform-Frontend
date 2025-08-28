"use client";

import { Button } from "@/components/ui/button";
import { ArrowLeftIcon } from "lucide-react";
import { useRouter } from "next/navigation";

export function BackButton() {
  const router = useRouter();

  return (
    <Button
      variant="ghost"
      onClick={() => router.push("/home")}
      className="text-muted-foreground"
    >
      <ArrowLeftIcon className="size-4" />
      Back to home
    </Button>
  );
}
