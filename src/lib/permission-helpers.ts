import { Permission } from "@/common/enums/role.enum";

/**
 * Permission helper functions for checking permissions and routing
 * File: src/lib/permission-helpers.ts
 */

/**
 * Check if user has a specific permission
 * Superadmin bypass: Users with system.superadmin have all permissions
 */
export function checkPermission(
  userPermissions: string[],
  requiredPermission: string
): boolean {
  if (!userPermissions || userPermissions.length === 0) return false;

  // Superadmin bypass - check first
  if (userPermissions.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }

  return userPermissions.includes(requiredPermission);
}

/**
 * Check if user has any of the specified permissions
 * Superadmin bypass: Users with system.superadmin have all permissions
 */
export function checkAnyPermission(
  userPermissions: string[],
  requiredPermissions: string[]
): boolean {
  if (!userPermissions || userPermissions.length === 0) return false;

  // Superadmin bypass - check first
  if (userPermissions.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }

  return requiredPermissions.some((permission) =>
    userPermissions.includes(permission)
  );
}

/**
 * Check if user has all of the specified permissions
 * Superadmin bypass: Users with system.superadmin have all permissions
 */
export function checkAllPermissions(
  userPermissions: string[],
  requiredPermissions: string[]
): boolean {
  if (!userPermissions || userPermissions.length === 0) return false;

  // Superadmin bypass - check first
  if (userPermissions.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }

  return requiredPermissions.every((permission) =>
    userPermissions.includes(permission)
  );
}

/**
 * Check if user is superadmin
 */
export function isSuperadmin(userPermissions: string[]): boolean {
  if (!userPermissions || userPermissions.length === 0) return false;
  return userPermissions.includes(Permission.SYSTEM_SUPERADMIN);
}

/**
 * Get dashboard route based on user permissions
 * Checks in priority order (superadmin first, learner last)
 * 
 * Priority order:
 * 1. dashboard.superadmin.view → /admin (superadmin uses same admin dashboard)
 * 2. dashboard.admin.view → /admin
 * 3. dashboard.instructor.view → /instructor
 * 4. dashboard.coach.view → /home (coach uses learner dashboard)
 * 5. dashboard.learner.view → /home
 * 
 * @param userPermissions - Array of user permissions
 * @returns Dashboard route string or null if no dashboard permission found
 */
export function getDashboardRoute(userPermissions: string[]): string | null {
  if (!userPermissions || userPermissions.length === 0) return null;

  // Check in priority order (superadmin first, learner last)
  if (userPermissions.includes(Permission.DASHBOARD_SUPERADMIN_VIEW)) {
    return "/admin"; // Superadmin uses same admin dashboard with organization switcher
  }
  if (userPermissions.includes(Permission.DASHBOARD_ADMIN_VIEW)) {
    return "/admin";
  }
  if (userPermissions.includes(Permission.DASHBOARD_INSTRUCTOR_VIEW)) {
    return "/instructor";
  }
  if (userPermissions.includes(Permission.DASHBOARD_COACH_VIEW)) {
    return "/home"; // Coach uses learner dashboard
  }
  if (userPermissions.includes(Permission.DASHBOARD_LEARNER_VIEW)) {
    return "/home";
  }

  return null;
}

/**
 * Get dashboard permission for a user
 * Returns the highest priority dashboard permission
 */
export function getDashboardPermission(
  userPermissions: string[]
): string | null {
  if (!userPermissions || userPermissions.length === 0) return null;

  // Check in priority order
  const dashboardPermissions = [
    Permission.DASHBOARD_SUPERADMIN_VIEW,
    Permission.DASHBOARD_ADMIN_VIEW,
    Permission.DASHBOARD_INSTRUCTOR_VIEW,
    Permission.DASHBOARD_COACH_VIEW,
    Permission.DASHBOARD_LEARNER_VIEW,
  ];

  for (const permission of dashboardPermissions) {
    if (userPermissions.includes(permission)) {
      return permission;
    }
  }

  return null;
}

/**
 * Check if user has a specific dashboard permission
 */
export function hasDashboardPermission(
  userPermissions: string[],
  dashboardPermission: string
): boolean {
  return checkPermission(userPermissions, dashboardPermission);
}


