"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

/**
 * Component that redirects users to their appropriate dashboard based on permissions
 * File: src/components/dashboard-redirect.tsx
 */
export function DashboardRedirect() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const { getDashboardRoute } = usePermissions();

  useEffect(() => {
    if (!isLoading && user) {
      const dashboardRoute = getDashboardRoute();
      if (dashboardRoute) {
        router.replace(dashboardRoute);
      } else {
        // No dashboard permission found, redirect to unauthorized
        router.replace("/unauthorized");
      }
    } else if (!isLoading && !user) {
      // Not authenticated, redirect to login
      router.replace("/signin");
    }
  }, [user, isLoading, router, getDashboardRoute]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <LoadingSpinner />
      <div className="ml-4">Redirecting to your dashboard...</div>
    </div>
  );
}


