"use client";

import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/hooks/use-auth";
import { usePathname } from "next/navigation";
import { ReactNode } from "react";

export function SessionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { isLoading } = useAuth();

  // Always call useAuth to maintain hook order, but conditionally use its values
  const isAuthPage = ["/signin", "/signup", "/"].includes(pathname);

  // On auth pages, don't show loading state
  if (isAuthPage) {
    return <>{children}</>;
  }

  // On non-auth pages, show loading overlay instead of replacing content
  // This preserves the navbar/sidebar during loading
  if (isLoading) {
    return (
      <>
        {children}
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
          <LoadingSpinner />
        </div>
      </>
    );
  }

  return <>{children}</>;
}
