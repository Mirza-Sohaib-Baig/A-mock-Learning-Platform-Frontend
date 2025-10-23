"use client";

import { Permission, Role } from "@/common/enums/role.enum";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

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
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push(redirectTo);
    }
  }, [isLoading, isAuthenticated, router, redirectTo]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !user) {
    return fallback || <div>Please sign in to access this page.</div>;
  }

  // Check roles
  if (requiredRoles.length > 0) {
    const hasRequiredRoles = requireAllRoles
      ? requiredRoles.every((role) => user.roles.includes(role))
      : requiredRoles.some((role) => user.roles.includes(role));

    if (!hasRequiredRoles) {
      return (
        fallback || (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Access Denied
              </h1>
              <p className="text-gray-600 mb-4">
                You don't have permission to access this page.
              </p>
              <button
                onClick={() => router.back()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Go Back
              </button>
            </div>
          </div>
        )
      );
    }
  }

  // Check permissions
  if (requiredPermissions.length > 0) {
    const hasRequiredPermissions = requireAllPermissions
      ? requiredPermissions.every((permission) =>
          user.permissions.includes(permission)
        )
      : requiredPermissions.some((permission) =>
          user.permissions.includes(permission)
        );

    if (!hasRequiredPermissions) {
      return (
        fallback || (
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">
                Access Denied
              </h1>
              <p className="text-gray-600 mb-4">
                You don't have the required permissions to access this page.
              </p>
              <button
                onClick={() => router.back()}
                className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
              >
                Go Back
              </button>
            </div>
          </div>
        )
      );
    }
  }

  return <>{children}</>;
}

// Convenience components for common use cases
export function AdminOnlyRoute({
  children,
  fallback,
}: {
  children: React.ReactNode;
  fallback?: React.ReactNode;
}) {
  return (
    <ProtectedRoute
      requiredRoles={[Role.Admin, Role.SuperAdmin]}
      fallback={fallback}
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
      requiredRoles={[Role.Instructor, Role.Admin, Role.SuperAdmin]}
      fallback={fallback}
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
      requiredRoles={[Role.Learner, Role.Student, Role.StudentUpper]}
      fallback={fallback}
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
    <ProtectedRoute requiredRoles={[Role.SuperAdmin]} fallback={fallback}>
      {children}
    </ProtectedRoute>
  );
}
