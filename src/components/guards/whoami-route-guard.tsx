"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  hasWhoamiPermission,
  getDashboardRouteFromWhoami,
} from "@/lib/whoami-permissions";

interface WhoamiRouteGuardProps {
  children: ReactNode;
  module: string;
  functionName: string;
  action?: string; // Defaults to "View"
  fallback?: ReactNode;
  redirectTo?: string;
}

/**
 * Route guard based on new whoami permission structure
 * Checks if user has permission: Module.Function.Action (defaults to View)
 */
export function WhoamiRouteGuard({
  children,
  module,
  functionName,
  action = "View",
  fallback = null,
  redirectTo,
}: WhoamiRouteGuardProps) {
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !whoamiUser) {
    router.push("/signin");
    return null;
  }

  const hasPermission = hasWhoamiPermission(
    whoamiUser,
    module,
    functionName,
    action
  );

  if (!hasPermission) {
    if (redirectTo) {
      router.push(redirectTo);
      return null;
    }

    // Default redirect to user's dashboard
    const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser);
    if (dashboardRoute) {
      router.push(dashboardRoute);
      return null;
    }

    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// Convenience guards for common modules
export function UsersRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="User"
      functionName="Account"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

export function CoursesRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="Course"
      functionName="Courses"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

/**
 * Learner/Coach Dashboard Guard
 * Allows access for users with either Dashboard.Learner.View or Dashboard.Coach.View
 * Both roles use the same learner dashboard routes (e.g. /home)
 */
export function LearnerDashboardGuard({
  children,
  fallback,
  redirectTo,
}: {
  children: ReactNode;
  fallback?: ReactNode;
  redirectTo?: string;
}) {
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !whoamiUser) {
    router.push("/signin");
    return null;
  }

  const hasLearnerPermission = hasWhoamiPermission(
    whoamiUser,
    "Dashboard",
    "Learner",
    "View"
  );
  const hasCoachPermission = hasWhoamiPermission(
    whoamiUser,
    "Dashboard",
    "Coach",
    "View"
  );

  const hasAccess = hasLearnerPermission || hasCoachPermission;

  if (!hasAccess) {
    if (redirectTo) {
      router.push(redirectTo);
      return null;
    }

    // Default redirect to user's dashboard (prevents loops)
    const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser);
    if (dashboardRoute) {
      router.push(dashboardRoute);
      return null;
    }

    return <>{fallback}</>;
  }

  return <>{children}</>;
}

export function AssessmentsRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="Assessment"
      functionName="Assessments"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

export function ResourcesRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="Resource"
      functionName="Resources"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

export function EventsRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="Event"
      functionName="Events"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

export function ReportsRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="Report"
      functionName="Reports"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

export function RRIRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="RRI"
      functionName="RRI"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

export function OrganizationsRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="Organization"
      functionName="Organization"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

export function CaseManagementRouteGuard({
  children,
  fallback,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="Case"
      functionName="CaseManagement"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

/**
 * Admin Dashboard Guard
 * Allows access for users with either Dashboard.Admin.View or Dashboard.Superadmin.View permissions
 * Superadmin and regular admin both use the same admin dashboard
 */
export function AdminDashboardGuard({
  children,
  fallback,
  redirectTo,
}: {
  children: ReactNode;
  fallback?: ReactNode;
  redirectTo?: string;
}) {
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const router = useRouter();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !whoamiUser) {
    router.push("/signin");
    return null;
  }

  // Check for either Admin or Superadmin dashboard permission
  const hasAdminPermission = hasWhoamiPermission(
    whoamiUser,
    "Dashboard",
    "Admin",
    "View"
  );
  const hasSuperadminPermission = hasWhoamiPermission(
    whoamiUser,
    "Dashboard",
    "Superadmin",
    "View"
  );

  const hasAccess = hasAdminPermission || hasSuperadminPermission;

  if (!hasAccess) {
    if (redirectTo) {
      router.push(redirectTo);
      return null;
    }

    // Default redirect to user's dashboard
    const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser);
    if (dashboardRoute) {
      router.push(dashboardRoute);
      return null;
    }

    return <>{fallback}</>;
  }

  return <>{children}</>;
}

