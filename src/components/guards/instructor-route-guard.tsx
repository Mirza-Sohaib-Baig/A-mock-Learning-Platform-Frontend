"use client";

import { ReactNode, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  canViewEvents,
  canViewCourses,
  canViewAssessments,
  canViewResources,
  canViewReports,
  canViewRRI,
  canViewCaseManagement,
  hasWhoamiPermission,
  getDashboardRouteFromWhoami,
} from "@/lib/whoami-permissions";

/**
 * Route guard for instructor dashboard routes
 * Uses the same permission checks as the sidebar menu generation
 * If a menu item is hidden, the route should also be protected
 */
export function InstructorRouteGuard({ children }: { children: ReactNode }) {
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Map routes to permission check functions (same logic as whoami-menu.ts)
  const checkRoutePermission = (path: string): boolean => {
    if (!whoamiUser) return false;

    // Home/Dashboard - always allowed if user has instructor dashboard access
    if (path === "/instructor" || path === "/instructor/dashboard") {
      return hasWhoamiPermission(whoamiUser, "Dashboard", "Instructor", "View");
    }

    // Users routes
    if (path.startsWith("/instructor/users")) {
      // Student Progress requires different permission
      if (path === "/instructor/users/progress") {
        return (
          hasWhoamiPermission(whoamiUser, "User", "Progress", "View") ||
          hasWhoamiPermission(whoamiUser, "Learner", "Progress", "View")
        );
      }
      // Other user routes require User.Account.View
      return hasWhoamiPermission(whoamiUser, "User", "Account", "View");
    }

    // Courses routes
    if (path.startsWith("/instructor/courses")) {
      return canViewCourses(whoamiUser);
    }

    // Assessments/Exams routes
    if (path.startsWith("/instructor/exams") || path.startsWith("/instructor/assessments")) {
      return canViewAssessments(whoamiUser);
    }

    // Resources routes
    if (path.startsWith("/instructor/resources")) {
      return canViewResources(whoamiUser);
    }

    // Events routes
    if (path.startsWith("/instructor/events")) {
      return canViewEvents(whoamiUser);
    }

    // RRI routes
    if (path.startsWith("/instructor/rq-resilience")) {
      return canViewRRI(whoamiUser);
    }

    // Reports routes
    if (path.startsWith("/instructor/reports")) {
      return canViewReports(whoamiUser);
    }

    // Case Management routes
    if (path.startsWith("/instructor/cases")) {
      return canViewCaseManagement(whoamiUser);
    }

    // Account Settings routes - require User.Profile.View
    if (path.startsWith("/account-settings")) {
      return hasWhoamiPermission(whoamiUser, "User", "Profile", "View");
    }

    // Default: allow if user has instructor dashboard access
    // This handles routes that don't have specific permission checks
    return hasWhoamiPermission(whoamiUser, "Dashboard", "Instructor", "View");
  };

  const hasPermission = whoamiUser ? checkRoutePermission(pathname) : false;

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

