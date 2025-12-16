"use client";

import { ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { usePermissions } from "@/hooks/use-permissions";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

interface PermissionGuardProps {
  children: ReactNode;
  requiredPermissions: string[];
  fallback?: ReactNode;
  redirectTo?: string;
  requireAll?: boolean; // If true, requires ALL permissions; if false, requires ANY
}

/**
 * Component that renders children only if user has required permissions
 * Supports superadmin bypass
 * File: src/components/guards/permission-guard.tsx
 */
export function PermissionGuard({
  children,
  requiredPermissions,
  fallback = null,
  redirectTo = "/unauthorized",
  requireAll = true,
}: PermissionGuardProps) {
  const { user, isLoading } = useAuth();
  const { hasPermission, hasAnyPermission, hasAllPermissions, isSuperadmin } =
    usePermissions();
  const router = useRouter();

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    router.push("/signin");
    return null;
  }

  // Superadmin bypass - check first
  if (isSuperadmin()) {
    return <>{children}</>;
  }

  // Check permissions
  const hasAccess = requireAll
    ? hasAllPermissions(requiredPermissions)
    : hasAnyPermission(requiredPermissions);

  if (!hasAccess) {
    if (redirectTo) {
      router.push(redirectTo);
      return null;
    }
    return <>{fallback}</>;
  }

  return <>{children}</>;
}


