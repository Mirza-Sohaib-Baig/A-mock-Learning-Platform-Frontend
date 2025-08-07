"use client";

import { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export function SessionProvider({ children }: { children: ReactNode }) {
  const { isLoading } = useAuth();

  // Don't render children while loading to prevent flash of unauthorized content
  if (isLoading) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}
