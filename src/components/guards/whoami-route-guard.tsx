"use client";

import { ReactNode, useEffect, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import {
  hasWhoamiPermission,
  getDashboardRouteFromWhoami,
  canViewResources,
  canViewOwnProfile,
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
  const { selectedRoleId } = useSidebar();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Calculate permission before any conditional returns
  const hasPermission = whoamiUser
    ? hasWhoamiPermission(whoamiUser, module, functionName, action, selectedRoleId)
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
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser, selectedRoleId);
        if (dashboardRoute) {
          router.push(dashboardRoute);
        }
      }
    }
  }, [isLoading, isAuthenticated, whoamiUser, hasPermission, redirectTo, router, selectedRoleId]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !whoamiUser) {
    return null;
  }

  if (!hasPermission) {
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
      module="Users"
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
      module="Courses"
      functionName="Course"
      action="View"
      fallback={fallback}
    >
      {children}
    </WhoamiRouteGuard>
  );
}

/**
 * Learner Dashboard Guard
 * Allows access for users with Dashboard.Learner.View permission
 * Note: Users with Dashboard.Coach.View will be redirected to /coach via getDashboardRouteFromWhoami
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
  const { selectedRoleId } = useSidebar();
  const router = useRouter();
  const pathname = usePathname();
  const hasRedirected = useRef(false);

  // Calculate permissions before any conditional returns
  const hasLearnerPermission = whoamiUser
    ? hasWhoamiPermission(whoamiUser, "Dashboard", "Learner", "View", selectedRoleId)
    : false;
  const hasCoachPermission = whoamiUser
    ? hasWhoamiPermission(whoamiUser, "Dashboard", "Coach", "View", selectedRoleId)
    : false;
  // Allow access to /profile for users with Users.Profile.View (e.g. instructors)
  const isProfilePage = pathname === "/profile";
  const hasProfilePermission = whoamiUser
    ? canViewOwnProfile(whoamiUser, selectedRoleId)
    : false;
  const hasAccess =
    hasLearnerPermission ||
    hasCoachPermission ||
    (isProfilePage && hasProfilePermission);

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
      !hasAccess &&
      !hasRedirected.current
    ) {
      hasRedirected.current = true;
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser, selectedRoleId);
        if (dashboardRoute) {
          router.push(dashboardRoute);
        }
      }
    }
  }, [isLoading, isAuthenticated, whoamiUser, hasAccess, redirectTo, router, selectedRoleId, pathname]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !whoamiUser) {
    return null;
  }

  if (!hasAccess) {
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
      module="Assessments"
      functionName="Assessment"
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
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const { selectedRoleId } = useSidebar();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Check if user has Resources.Resource.View OR Courses.Content.View (for instructors)
  const hasPermission = canViewResources(whoamiUser, selectedRoleId);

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
    return <>{fallback}</>;
  }

  return <>{children}</>;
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
      module="Events"
      functionName="Event"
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
      module="Reports"
      functionName="Report"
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
      module="Assessments"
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
      module="Organizations"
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
      module="Cases"
      functionName="Case"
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
  const { selectedRoleId } = useSidebar();
  const router = useRouter();
  const hasRedirected = useRef(false);

  // Calculate permissions before any conditional returns
  const hasAdminPermission = whoamiUser
    ? hasWhoamiPermission(whoamiUser, "Dashboard", "Admin", "View", selectedRoleId)
    : false;
  const hasSuperadminPermission = whoamiUser
    ? hasWhoamiPermission(whoamiUser, "Dashboard", "Superadmin", "View", selectedRoleId)
    : false;
  const hasAccess = hasAdminPermission || hasSuperadminPermission;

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
      !hasAccess &&
      !hasRedirected.current
    ) {
      hasRedirected.current = true;
      if (redirectTo) {
        router.push(redirectTo);
      } else {
        const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser, selectedRoleId);
        if (dashboardRoute) {
          router.push(dashboardRoute);
        }
      }
    }
  }, [isLoading, isAuthenticated, whoamiUser, hasAccess, redirectTo, router, selectedRoleId]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !whoamiUser) {
    return null;
  }

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

