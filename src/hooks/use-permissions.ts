"use client";

import { useAuth } from "@/hooks/use-auth";
import {
  checkPermission,
  checkAnyPermission,
  checkAllPermissions,
  getDashboardRoute,
  isSuperadmin,
} from "@/lib/permission-helpers";

/**
 * Hook for permission checking and dashboard routing
 * File: src/hooks/use-permissions.ts
 */
export function usePermissions() {
  const { user } = useAuth();

  const userPermissions = user?.permissions || [];

  /**
   * Check if user has a specific permission
   * Superadmin bypass: Users with system.superadmin have all permissions
   */
  const hasPermission = (permission: string): boolean => {
    return checkPermission(userPermissions, permission);
  };

  /**
   * Check if user has any of the specified permissions
   * Superadmin bypass: Users with system.superadmin have all permissions
   */
  const hasAnyPermission = (permissions: string[]): boolean => {
    return checkAnyPermission(userPermissions, permissions);
  };

  /**
   * Check if user has all of the specified permissions
   * Superadmin bypass: Users with system.superadmin have all permissions
   */
  const hasAllPermissions = (permissions: string[]): boolean => {
    return checkAllPermissions(userPermissions, permissions);
  };

  /**
   * Get dashboard route for the current user
   * Returns null if no dashboard permission found
   */
  const getDashboardRouteForUser = (): string | null => {
    return getDashboardRoute(userPermissions);
  };

  /**
   * Check if current user is superadmin
   */
  const isSuperadminUser = (): boolean => {
    return isSuperadmin(userPermissions);
  };

  return {
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
    getDashboardRoute: getDashboardRouteForUser,
    isSuperadmin: isSuperadminUser,
    permissions: userPermissions,
  };
}


