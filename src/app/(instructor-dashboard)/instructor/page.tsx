"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export default function InstructorPage() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to dashboard
    router.replace("/instructor/dashboard");
  }, [router]);

  return <LoadingSpinner />;
}
