"use client";

import { ReactNode, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  hasWhoamiPermission,
  getDashboardRouteFromWhoami,
} from "@/lib/whoami-permissions";

/**
 * Route guard for coach dashboard routes
 * Checks for Dashboard.Coach.View permission
 */
export function CoachRouteGuard({ children }: { children: ReactNode }) {
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const { selectedRoleId } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Check if user has coach dashboard permission
  const hasPermission = whoamiUser
    ? hasWhoamiPermission(whoamiUser, "Dashboard", "Coach", "View", selectedRoleId)
    : false;

  // Handle unauthenticated redirect
  useEffect(() => {
    if (!isLoading && !isAuthenticated && !whoamiUser && !hasRedirected.current) {
      hasRedirected.current = true;
      router.push("/signin");
    }
  }, [isLoading, isAuthenticated, whoamiUser, router]);

  // Handle unauthorized redirect
  useEffect(() => {
    if (
      !isLoading &&
      isAuthenticated &&
      whoamiUser &&
      !hasPermission &&
      !hasRedirected.current
    ) {
      hasRedirected.current = true;
      const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser, selectedRoleId);
      if (dashboardRoute) {
        router.push(dashboardRoute);
      } else {
        router.push("/signin");
      }
    }
  }, [isLoading, isAuthenticated, whoamiUser, hasPermission, router, selectedRoleId]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !whoamiUser) {
    return null;
  }

  if (!hasPermission) {
    // Show loading while redirecting
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}

