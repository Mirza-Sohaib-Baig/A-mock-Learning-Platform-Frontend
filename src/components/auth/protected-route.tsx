"use client";

import { Permission, Role } from "@/common/enums/role.enum";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { checkPermission, checkAnyPermission, checkAllPermissions, isSuperadmin } from "@/lib/permission-helpers";

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRoles?: string[];
  requiredPermissions?: Permission[];
  requireAllRoles?: boolean;
  requireAllPermissions?: boolean;
  fallback?: React.ReactNode;
  redirectTo?: string;
}

export function ProtectedRoute({
  children,
  requiredRoles = [],
  requiredPermissions = [],
  requireAllRoles = false,
  requireAllPermissions = false,
  fallback,
  redirectTo = "/signin",
}: ProtectedRouteProps) {
  const { user, isLoading, isAuthenticated } = useAuth();
  const { getDashboardRoute } = usePermissions();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Calculate permission and role checks at top level
  const userPermissions = user?.permissions || [];
  const isUserSuperadmin = isSuperadmin(userPermissions);
  
  const hasRequiredPermissions = requiredPermissions.length > 0
    ? (requireAllPermissions
        ? checkAllPermissions(userPermissions, requiredPermissions.map(p => p as string))
        : checkAnyPermission(userPermissions, requiredPermissions.map(p => p as string)))
    : true; // If no permissions required, pass check

  const hasRequiredRoles = requiredRoles.length > 0
    ? (requireAllRoles
        ? requiredRoles.every((role) => user?.roles.includes(role))
        : requiredRoles.some((role) => user?.roles.includes(role)))
    : true; // If no roles required, pass check

  const isAuthorized = isUserSuperadmin || (hasRequiredPermissions && hasRequiredRoles);

  // Determine redirect destination for unauthorized users
  const dashboardRoute = getDashboardRoute();
  const finalRedirectTo = redirectTo === "/signin" 
    ? (dashboardRoute || "/unauthorized")
    : redirectTo;

  // Handle unauthenticated users
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(redirectTo);
    }
  }, [isLoading, isAuthenticated, router, redirectTo]);

  // Handle unauthorized but authenticated users
  useEffect(() => {
    if (!isLoading && isAuthenticated && user && !isAuthorized && !fallback && !hasRedirected.current) {
      hasRedirected.current = true;
      router.replace(finalRedirectTo);
    }
  }, [isLoading, isAuthenticated, user, isAuthorized, fallback, finalRedirectTo, router]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !user) {
    return fallback || <div>Please sign in to access this page.</div>;
  }

  // Superadmin bypass - check first
  if (isUserSuperadmin) {
    return <>{children}</>;
  }

  // Check if user is authorized
  if (!isAuthorized) {
    // If fallback is provided, show it instead of redirecting
    if (fallback) {
      return <>{fallback}</>;
    }

    // Show loading while redirecting
    return <LoadingSpinner />;
  }

  return <>{children}</>;
}

// Convenience components for common use cases (permission-based)
// These components automatically redirect unauthorized users to their appropriate dashboard
// or to /unauthorized if they have no dashboard permissions
export function AdminOnlyRoute({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <ProtectedRoute
      requiredPermissions={[Permission.DASHBOARD_ADMIN_VIEW, Permission.DASHBOARD_SUPERADMIN_VIEW]}
      requireAllPermissions={false}
      fallback={fallback}
      // redirectTo defaults to "/signin" which triggers automatic dashboard redirect
    >
      {children}
    </ProtectedRoute>
  );
}

export function InstructorOnlyRoute({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <ProtectedRoute
      requiredPermissions={[Permission.DASHBOARD_INSTRUCTOR_VIEW]}
      fallback={fallback}
      // redirectTo defaults to "/signin" which triggers automatic dashboard redirect
    >
      {children}
    </ProtectedRoute>
  );
}

export function LearnerOnlyRoute({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <ProtectedRoute
      requiredPermissions={[Permission.DASHBOARD_LEARNER_VIEW, Permission.DASHBOARD_COACH_VIEW]}
      requireAllPermissions={false}
      fallback={fallback}
      // redirectTo defaults to "/signin" which triggers automatic dashboard redirect
    >
      {children}
    </ProtectedRoute>
  );
}

export function SuperAdminOnlyRoute({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <ProtectedRoute
      requiredPermissions={[Permission.DASHBOARD_SUPERADMIN_VIEW]}
      fallback={fallback}
      // redirectTo defaults to "/signin" which triggers automatic dashboard redirect
    >
      {children}
    </ProtectedRoute>
  );
}
