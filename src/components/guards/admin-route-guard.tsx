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
  const { selectedRoleId } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Map routes to permission check functions (same logic as whoami-menu.ts)
  const checkRoutePermission = (path: string): boolean => {
    if (!whoamiUser) return false;

    // Check if user has admin or superadmin dashboard access
    const isSuperadminDashboard = hasWhoamiPermission(whoamiUser, "Dashboard", "Superadmin", "View", selectedRoleId);
    const isAdminDashboard = hasWhoamiPermission(whoamiUser, "Dashboard", "Admin", "View", selectedRoleId);
    
    if (!isSuperadminDashboard && !isAdminDashboard) {
      return false;
    }

    // Home/Dashboard - always allowed if user has admin dashboard access
    if (path === "/admin" || path === "/admin/dashboard") {
      return isAdminDashboard || isSuperadminDashboard;
    }

    // Users routes
    if (path.startsWith("/admin/users")) {
      // Roles & Permissions page requires Users.Roles.View
      if (path === "/admin/users/roles-permissions") {
        return hasWhoamiPermission(whoamiUser, "Users", "Roles", "View", selectedRoleId);
      }
      // Edit role page requires Users.Roles.View
      if (path.startsWith("/admin/users/edit-role")) {
        return hasWhoamiPermission(whoamiUser, "Users", "Roles", "View", selectedRoleId);
      }
      // New role page requires Users.Roles.Create (to create, you need view + create)
      if (path === "/admin/users/new-role") {
        const canView = hasWhoamiPermission(whoamiUser, "Users", "Roles", "View", selectedRoleId);
        const canCreate = hasWhoamiPermission(whoamiUser, "Users", "Roles", "Create", selectedRoleId);
        return canView && canCreate;
      }
      // Main users page requires Users.Account.View specifically
      if (path === "/admin/users") {
        return hasWhoamiPermission(whoamiUser, "Users", "Account", "View", selectedRoleId);
      }
      // Other user routes require Users.Account.View
      return canViewUsers(whoamiUser, selectedRoleId);
    }

    // Organizations routes
    if (path.startsWith("/admin/organizations")) {
      return canViewOrganizations(whoamiUser, selectedRoleId);
    }

    // Courses routes
    if (path.startsWith("/admin/courses")) {
      return canViewCourses(whoamiUser, selectedRoleId);
    }

    // Assessments/Exams routes
    if (path.startsWith("/admin/exams") || path.startsWith("/admin/assessments")) {
      return canViewAssessments(whoamiUser, selectedRoleId);
    }

    // Resources routes
    if (path.startsWith("/admin/resources")) {
      return canViewResources(whoamiUser, selectedRoleId);
    }

    // Events routes
    if (path.startsWith("/admin/events")) {
      return canViewEvents(whoamiUser, selectedRoleId);
    }

    // RRI routes
    if (path.startsWith("/admin/rq-resilience")) {
      return canViewRRI(whoamiUser, selectedRoleId);
    }

    // Reports routes
    if (path.startsWith("/admin/reports")) {
      return canViewReports(whoamiUser, selectedRoleId);
    }

    // Case Management routes
    if (path.startsWith("/admin/cases")) {
      return canViewCaseManagement(whoamiUser, selectedRoleId);
    }

    // Account Settings routes - require Users.Profile.View
    if (path.startsWith("/account-settings")) {
      return hasWhoamiPermission(whoamiUser, "Users", "Profile", "View", selectedRoleId);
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

