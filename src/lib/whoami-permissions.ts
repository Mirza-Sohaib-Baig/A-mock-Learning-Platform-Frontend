/**
 * Helper functions for working with the new whoami permission structure
 * File: src/lib/whoami-permissions.ts
 */

import { WhoamiResponse } from "@/types/whoami";

/**
 * Check if user has a specific permission in the new structure
 * Format: Module.Function.Action (e.g., "User.Account.View")
 */
export function hasWhoamiPermission(
  user: WhoamiResponse | null,
  module: string,
  functionName: string,
  action: string
): boolean {
  if (!user || !user.roles || user.roles.length === 0) {
    return false;
  }

  // Check all roles for the permission
  for (const role of user.roles) {
    if (!role.permissions) continue;

    const modulePermissions = role.permissions[module];
    if (!modulePermissions) continue;

    const functionPermissions = modulePermissions[functionName];
    if (!functionPermissions) continue;

    if (functionPermissions[action] === true) {
      return true;
    }
  }

  return false;
}

/**
 * Check if user has View permission for a module
 * This is the main function used for menu items and route guards
 */
export function hasModuleViewPermission(
  user: WhoamiResponse | null,
  module: string,
  functionName?: string
): boolean {
  if (!user || !user.roles || user.roles.length === 0) {
    return false;
  }

  // If functionName is provided, check that specific function
  if (functionName) {
    return hasWhoamiPermission(user, module, functionName, "View");
  }

  // Otherwise, check if any function in the module has View permission
  for (const role of user.roles) {
    if (!role.permissions) continue;

    const modulePermissions = role.permissions[module];
    if (!modulePermissions) continue;

    // Check all functions in the module
    for (const funcName in modulePermissions) {
      const functionPermissions = modulePermissions[funcName];
      if (functionPermissions && functionPermissions["View"] === true) {
        return true;
      }
    }
  }

  return false;
}

/**
 * Get dashboard route based on Dashboard module permissions
 */
export function getDashboardRouteFromWhoami(
  user: WhoamiResponse | null
): string | null {
  if (!user) return null;

  // Check Dashboard.Superadmin.View (highest priority)
  if (hasWhoamiPermission(user, "Dashboard", "Superadmin", "View")) {
    return "/admin"; // Superadmin uses same admin dashboard
  }

  // Check Dashboard.Admin.View
  if (hasWhoamiPermission(user, "Dashboard", "Admin", "View")) {
    return "/admin";
  }

  // Check Dashboard.Instructor.View
  if (hasWhoamiPermission(user, "Dashboard", "Instructor", "View")) {
    return "/instructor";
  }

  // Check Dashboard.Learner.View
  if (hasWhoamiPermission(user, "Dashboard", "Learner", "View")) {
    return "/home";
  }

  // Check Dashboard.Coach.View
  if (hasWhoamiPermission(user, "Dashboard", "Coach", "View")) {
    return "/home";
  }

  return null;
}

/**
 * Check if user can view Users module
 */
export function canViewUsers(user: WhoamiResponse | null): boolean {
  return (
    hasWhoamiPermission(user, "User", "Account", "View") ||
    hasWhoamiPermission(user, "User", "Profile", "View") ||
    hasWhoamiPermission(user, "User", "Roles", "View")
  );
}

/**
 * Check if user can view Courses module
 */
export function canViewCourses(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "Course", "Courses", "View");
}

/**
 * Check if user can view Assessments module
 */
export function canViewAssessments(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "Assessment", "Assessments", "View");
}

/**
 * Check if user can view Resources module
 * Supports both permission patterns:
 * - Resource.Resources.View (for admin/learner)
 * - Course.Resources.View (for instructors)
 */
export function canViewResources(user: WhoamiResponse | null): boolean {
  return (
    hasWhoamiPermission(user, "Resource", "Resources", "View") ||
    hasWhoamiPermission(user, "Course", "Resources", "View")
  );
}

/**
 * Check if user can view Events module
 */
export function canViewEvents(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "Event", "Events", "View");
}

/**
 * Check if user can view Reports module
 */
export function canViewReports(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "Report", "Reports", "View");
}

/**
 * Check if user can view RRI module
 */
export function canViewRRI(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "RRI", "RRI", "View");
}

/**
 * Check if user can view Organizations (inside Users)
 */
export function canViewOrganizations(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "Organization", "Organization", "View");
}

/**
 * Check if user can view Dashboard (Home)
 */
export function canViewDashboard(user: WhoamiResponse | null): boolean {
  return (
    hasWhoamiPermission(user, "Dashboard", "Superadmin", "View") ||
    hasWhoamiPermission(user, "Dashboard", "Admin", "View") ||
    hasWhoamiPermission(user, "Dashboard", "Instructor", "View") ||
    hasWhoamiPermission(user, "Dashboard", "Learner", "View") ||
    hasWhoamiPermission(user, "Dashboard", "Coach", "View")
  );
}

/**
 * Check if user can view their own profile
 * Uses User.Profile.View permission (not User.Account.View)
 * This is the correct permission for viewing one's own profile
 */
export function canViewOwnProfile(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "User", "Profile", "View");
}

/**
 * Check if user can edit their own profile
 * Uses User.Profile.Edit permission
 */
export function canEditOwnProfile(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "User", "Profile", "Edit");
}

/**
 * Check if user can view Case Management module
 */
export function canViewCaseManagement(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "Case", "CaseManagement", "View");
}

/**
 * Check if user is superadmin
 * Checks for System.Superadmin.Manage permission in whoami structure
 */
export function isSuperadminFromWhoami(user: WhoamiResponse | null): boolean {
  return hasWhoamiPermission(user, "System", "Superadmin", "Manage");
}

