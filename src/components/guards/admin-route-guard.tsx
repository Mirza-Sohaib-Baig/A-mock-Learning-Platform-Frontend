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
  canViewUsers,
  canViewOrganizations,
  hasWhoamiPermission,
  getDashboardRouteFromWhoami,
} from "@/lib/whoami-permissions";

/**
 * Route guard for admin dashboard routes
 * Uses the same permission checks as the sidebar menu generation
 * If a menu item is hidden, the route should also be protected
 */
export function AdminRouteGuard({ children }: { children: ReactNode }) {
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Map routes to permission check functions (same logic as whoami-menu.ts)
  const checkRoutePermission = (path: string): boolean => {
    if (!whoamiUser) return false;

    // Check if user has admin or superadmin dashboard access
    const isSuperadminDashboard = hasWhoamiPermission(whoamiUser, "Dashboard", "Superadmin", "View");
    const isAdminDashboard = hasWhoamiPermission(whoamiUser, "Dashboard", "Admin", "View");
    
    if (!isSuperadminDashboard && !isAdminDashboard) {
      return false;
    }

    // Home/Dashboard - always allowed if user has admin dashboard access
    if (path === "/admin" || path === "/admin/dashboard") {
      return isAdminDashboard || isSuperadminDashboard;
    }

    // Users routes
    if (path.startsWith("/admin/users")) {
      // Roles & Permissions requires User.Roles.View
      if (path.startsWith("/admin/users/roles-permissions") || path.startsWith("/admin/users/edit-role")) {
        return hasWhoamiPermission(whoamiUser, "User", "Roles", "View");
      }
      // Other user routes require User.Account.View
      return canViewUsers(whoamiUser);
    }

    // Organizations routes
    if (path.startsWith("/admin/organizations")) {
      return canViewOrganizations(whoamiUser);
    }

    // Courses routes
    if (path.startsWith("/admin/courses")) {
      return canViewCourses(whoamiUser);
    }

    // Assessments/Exams routes
    if (path.startsWith("/admin/exams") || path.startsWith("/admin/assessments")) {
      return canViewAssessments(whoamiUser);
    }

    // Resources routes
    if (path.startsWith("/admin/resources")) {
      return canViewResources(whoamiUser);
    }

    // Events routes
    if (path.startsWith("/admin/events")) {
      return canViewEvents(whoamiUser);
    }

    // RRI routes
    if (path.startsWith("/admin/rq-resilience")) {
      return canViewRRI(whoamiUser);
    }

    // Reports routes
    if (path.startsWith("/admin/reports")) {
      return canViewReports(whoamiUser);
    }

    // Case Management routes
    if (path.startsWith("/admin/cases")) {
      return canViewCaseManagement(whoamiUser);
    }

    // Account Settings routes - require User.Profile.View
    if (path.startsWith("/account-settings")) {
      return hasWhoamiPermission(whoamiUser, "User", "Profile", "View");
    }

    // Default: allow if user has admin dashboard access
    // This handles routes that don't have specific permission checks
    return isAdminDashboard || isSuperadminDashboard;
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

