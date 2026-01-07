"use client";

import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import {
  checkPermission,
  checkAnyPermission,
  checkAllPermissions,
  getDashboardRoute,
  isSuperadmin,
} from "@/lib/permission-helpers";
import { getDashboardRouteFromWhoami } from "@/lib/whoami-permissions";

/**
 * Hook for permission checking and dashboard routing
 * File: src/hooks/use-permissions.ts
 * Updated to use new whoami permission structure
 */
export function usePermissions() {
  const { user, whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();

  // For backward compatibility, keep old permissions structure
  // But prefer whoami structure for new functionality
  const userPermissions = user?.permissions || [];

  /**
   * Check if user has a specific permission
   * Superadmin bypass: Users with system.superadmin have all permissions
   * @deprecated Use whoami permission structure instead
   */
  const hasPermission = (permission: string): boolean => {
    if (!userPermissions || !Array.isArray(userPermissions)) {
      return false;
    }
    return checkPermission(userPermissions, permission);
  };

  /**
   * Check if user has any of the specified permissions
   * Superadmin bypass: Users with system.superadmin have all permissions
   * @deprecated Use whoami permission structure instead
   */
  const hasAnyPermission = (permissions: string[]): boolean => {
    if (!userPermissions || !Array.isArray(userPermissions)) {
      return false;
    }
    return checkAnyPermission(userPermissions, permissions);
  };

  /**
   * Check if user has all of the specified permissions
   * Superadmin bypass: Users with system.superadmin have all permissions
   * @deprecated Use whoami permission structure instead
   */
  const hasAllPermissions = (permissions: string[]): boolean => {
    if (!userPermissions || !Array.isArray(userPermissions)) {
      return false;
    }
    return checkAllPermissions(userPermissions, permissions);
  };

  /**
   * Get dashboard route for the current user
   * Uses new whoami structure if available, falls back to old structure
   * Returns null if no dashboard permission found
   */
  const getDashboardRouteForUser = (): string | null => {
    // Prefer new whoami structure
    if (whoamiUser) {
      return getDashboardRouteFromWhoami(whoamiUser, selectedRoleId);
    }
    
    // Fallback to old structure (for backward compatibility)
    if (userPermissions && Array.isArray(userPermissions) && userPermissions.length > 0) {
      return getDashboardRoute(userPermissions);
    }
    
    return null;
  };

  /**
   * Check if current user is superadmin
   * @deprecated Use whoami permission structure instead
   */
  const isSuperadminUser = (): boolean => {
    if (!userPermissions || !Array.isArray(userPermissions)) {
      return false;
    }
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


