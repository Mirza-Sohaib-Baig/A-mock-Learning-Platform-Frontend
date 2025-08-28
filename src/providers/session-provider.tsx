"use client";

import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/hooks/use-auth";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

export function SessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  
  // Only call useAuth if we're not on an auth page to prevent hook issues
  const isAuthPage = ['/signin', '/signup', '/'].includes(pathname);
  
  if (isAuthPage) {
    return <>{children}</>;
  }
  
  const { isLoading } = useAuth();
  
  if (isLoading) {
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}
