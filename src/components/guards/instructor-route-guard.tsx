"use client";

import { ReactNode, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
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
  const { selectedRoleId } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Map routes to permission check functions (same logic as whoami-menu.ts)
  const checkRoutePermission = (path: string): boolean => {
    if (!whoamiUser) return false;

    // Home/Dashboard - always allowed if user has instructor dashboard access
    if (path === "/instructor" || path === "/instructor/dashboard") {
      return hasWhoamiPermission(whoamiUser, "Dashboard", "Instructor", "View", selectedRoleId);
    }

    // My Learner - requires "My Learner".Learner.View (whoami: "My Learner": { "Learner": { "View": true } })
    if (path.startsWith("/instructor/learners")) {
      return hasWhoamiPermission(whoamiUser, "My Learner", "Learner", "View", selectedRoleId);
    }

    // Users routes
    if (path.startsWith("/instructor/users")) {
      // Student Progress requires different permission
      if (path === "/instructor/users/progress") {
        // Note: Progress permission might be under Users.Profile or a separate function
        return hasWhoamiPermission(whoamiUser, "Users", "Profile", "View", selectedRoleId);
      }
      // Other user routes require Users.Account.View
      return hasWhoamiPermission(whoamiUser, "Users", "Account", "View", selectedRoleId);
    }

    // Courses routes
    if (path.startsWith("/instructor/courses")) {
      return canViewCourses(whoamiUser, selectedRoleId);
    }

    // Assessments/Exams routes
    if (path.startsWith("/instructor/exams") || path.startsWith("/instructor/assessments")) {
      return canViewAssessments(whoamiUser, selectedRoleId);
    }

    // Resources routes
    if (path.startsWith("/instructor/resources")) {
      return canViewResources(whoamiUser, selectedRoleId);
    }

    // Events routes
    if (path.startsWith("/instructor/events")) {
      return canViewEvents(whoamiUser, selectedRoleId);
    }

    // RRI routes
    if (path.startsWith("/instructor/rq-resilience")) {
      return canViewRRI(whoamiUser, selectedRoleId);
    }

    // Reports routes
    if (path.startsWith("/instructor/reports")) {
      return canViewReports(whoamiUser, selectedRoleId);
    }

    // Case Management routes
    if (path.startsWith("/instructor/cases")) {
      return canViewCaseManagement(whoamiUser, selectedRoleId);
    }

    // Account Settings routes - require Users.Profile.View
    if (path.startsWith("/account-settings")) {
      return hasWhoamiPermission(whoamiUser, "Users", "Profile", "View", selectedRoleId);
    }

    // Default: allow if user has instructor dashboard access
    // This handles routes that don't have specific permission checks
    return hasWhoamiPermission(whoamiUser, "Dashboard", "Instructor", "View", selectedRoleId);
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

