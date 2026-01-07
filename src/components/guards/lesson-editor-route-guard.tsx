"use client";

import { ReactNode, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { hasWhoamiPermission, getDashboardRouteFromWhoami } from "@/lib/whoami-permissions";

/**
 * Route guard for lesson-editor page
 * Checks if user has Course.Content.View permission
 */
export function LessonEditorRouteGuard({ children }: { children: ReactNode }) {
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Check if user has Courses.Content.View permission
  const hasPermission = whoamiUser
    ? hasWhoamiPermission(whoamiUser, "Courses", "Content", "View")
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
      const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser);
      if (dashboardRoute) {
        router.push(dashboardRoute);
      } else {
        router.push("/signin");
      }
    }
  }, [isLoading, isAuthenticated, whoamiUser, hasPermission, router]);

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

