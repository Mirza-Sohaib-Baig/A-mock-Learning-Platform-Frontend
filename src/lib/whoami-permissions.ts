/**
 * Helper functions for working with the new whoami permission structure
 * File: src/lib/whoami-permissions.ts
 */

import { WhoamiResponse } from "@/types/whoami";

/**
 * Check if user has a specific permission in the new structure
 * Format: Module.Function.Action (e.g., "User.Account.View")
 * If selectedRoleId is provided, only check that role's permissions
 */
export function hasWhoamiPermission(
  user: WhoamiResponse | null,
  module: string,
  functionName: string,
  action: string,
  selectedRoleId?: string | null
): boolean {
  if (!user || !user.roles || user.roles.length === 0) {
    return false;
  }

  let rolesToCheck = user.roles;

  // If selectedRoleId is provided, only check that role
  if (selectedRoleId) {
    const validRole = user.roles.find(role => role.id === selectedRoleId);
    // If selectedRoleId doesn't exist, fall back to all roles
    // This handles edge cases where selectedRoleId becomes desynchronized
    rolesToCheck = validRole ? [validRole] : user.roles;
  }

  // Check roles for the permission
  for (const role of rolesToCheck) {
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
 * If selectedRoleId is provided, only check that role's permissions
 */
export function hasModuleViewPermission(
  user: WhoamiResponse | null,
  module: string,
  functionName?: string,
  selectedRoleId?: string | null
): boolean {
  if (!user || !user.roles || user.roles.length === 0) {
    return false;
  }

  // If functionName is provided, check that specific function
  if (functionName) {
    return hasWhoamiPermission(user, module, functionName, "View", selectedRoleId);
  }

  // Get roles to check
  const rolesToCheck = selectedRoleId
    ? user.roles.filter(role => role.id === selectedRoleId)
    : user.roles;

  // Otherwise, check if any function in the module has View permission
  for (const role of rolesToCheck) {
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
 * If selectedRoleId is provided, only check that role's permissions
 */
export function getDashboardRouteFromWhoami(
  user: WhoamiResponse | null,
  selectedRoleId?: string | null
): string | null {
  if (!user) return null;

  // Check Dashboard.Superadmin.View (highest priority)
  if (hasWhoamiPermission(user, "Dashboard", "Superadmin", "View", selectedRoleId)) {
    return "/admin"; // Superadmin uses same admin dashboard
  }

  // Check Dashboard.Admin.View
  if (hasWhoamiPermission(user, "Dashboard", "Admin", "View", selectedRoleId)) {
    return "/admin";
  }

  // Check Dashboard.Instructor.View
  if (hasWhoamiPermission(user, "Dashboard", "Instructor", "View", selectedRoleId)) {
    return "/instructor";
  }

  // Check Dashboard.Coach.View
  if (hasWhoamiPermission(user, "Dashboard", "Coach", "View", selectedRoleId)) {
    return "/coach";
  }

  // Check Dashboard.Learner.View
  if (hasWhoamiPermission(user, "Dashboard", "Learner", "View", selectedRoleId)) {
    return "/home";
  }

  // Custom roles - if user has any Dashboard permission but doesn't match known types
  // Check if user has any Dashboard.View permission (for custom roles)
  if (selectedRoleId) {
    const selectedRole = user.roles.find(r => r.id === selectedRoleId);
    if (selectedRole && selectedRole.permissions && selectedRole.permissions["Dashboard"]) {
      // User has Dashboard permissions, return generic dashboard route
      return "/dashboard";
    }
  } else {
    // If no selectedRoleId, check all roles for Dashboard permissions
    for (const role of user.roles) {
      if (role.permissions && role.permissions["Dashboard"]) {
        // User has Dashboard permissions, return generic dashboard route
        return "/dashboard";
      }
    }
  }

  // Fallback: if user has any permissions at all, redirect to generic dashboard
  // This handles cases where custom roles might not have Dashboard module permissions
  if (user.roles && user.roles.length > 0) {
    const hasAnyPermissions = user.roles.some(role => 
      role.permissions && Object.keys(role.permissions).length > 0
    );
    if (hasAnyPermissions) {
      return "/dashboard";
    }
  }

  return null;
}

/**
 * Check if user can view Users module
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewUsers(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return (
    hasWhoamiPermission(user, "Users", "Account", "View", selectedRoleId) ||
    hasWhoamiPermission(user, "Users", "Profile", "View", selectedRoleId) ||
    hasWhoamiPermission(user, "Users", "Roles", "View", selectedRoleId)
  );
}

/**
 * Check if user can view Courses module
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewCourses(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Courses", "Course", "View", selectedRoleId);
}

/**
 * Check if user can view Assessments module
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewAssessments(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Assessments", "Assessment", "View", selectedRoleId);
}

/**
 * Check if user can view Resources module
 * Uses Resources.Resource.View permission for all roles
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewResources(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Resources", "Resource", "View", selectedRoleId);
}

/**
 * Check if user can view Events module
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewEvents(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Events", "Event", "View", selectedRoleId);
}

/**
 * Check if user can view Reports module
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewReports(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Reports", "Report", "View", selectedRoleId);
}

/**
 * Check if user can view RRI module
 * RRI is under Assessments module with RRI function
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewRRI(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Assessments", "RRI", "View", selectedRoleId);
}

/**
 * Check if user can view Organizations (inside Users)
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewOrganizations(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Organizations", "Organization", "View", selectedRoleId);
}

/**
 * Check if user can view Dashboard (Home)
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewDashboard(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  // Check known dashboard types
  if (
    hasWhoamiPermission(user, "Dashboard", "Superadmin", "View", selectedRoleId) ||
    hasWhoamiPermission(user, "Dashboard", "Admin", "View", selectedRoleId) ||
    hasWhoamiPermission(user, "Dashboard", "Instructor", "View", selectedRoleId) ||
    hasWhoamiPermission(user, "Dashboard", "Learner", "View", selectedRoleId) ||
    hasWhoamiPermission(user, "Dashboard", "Coach", "View", selectedRoleId)
  ) {
    return true;
  }

  // Check for custom roles with Dashboard permissions
  if (!user || !user.roles) return false;

  const rolesToCheck = selectedRoleId
    ? user.roles.filter(role => role.id === selectedRoleId)
    : user.roles;

  // Check if any role has Dashboard module permissions (for custom roles)
  for (const role of rolesToCheck) {
    if (role.permissions && role.permissions["Dashboard"]) {
      // If role has Dashboard module, check if it has any View permission
      const dashboardPermissions = role.permissions["Dashboard"];
      for (const funcName in dashboardPermissions) {
        const funcPerms = dashboardPermissions[funcName];
        if (funcPerms && funcPerms["View"] === true) {
          return true;
        }
      }
    }
  }

  // Fallback: if user has any permissions at all, allow dashboard access
  // This handles cases where custom roles might not have Dashboard module but have other permissions
  return rolesToCheck.some(role => 
    role.permissions && Object.keys(role.permissions).length > 0
  );
}

/**
 * Check if user can view their own profile
 * Uses Users.Profile.View permission (not Users.Account.View)
 * This is the correct permission for viewing one's own profile
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewOwnProfile(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Users", "Profile", "View", selectedRoleId);
}

/**
 * Check if user can edit their own profile
 * Uses Users.Profile.Update permission
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canEditOwnProfile(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Users", "Profile", "Update", selectedRoleId);
}

/**
 * Check if user can view Case Management module
 * If selectedRoleId is provided, only check that role's permissions
 */
export function canViewCaseManagement(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "Cases", "Case", "View", selectedRoleId);
}

/**
 * Check if user is superadmin
 * Checks for System.Superadmin.Manage permission in whoami structure
 * If selectedRoleId is provided, only check that role's permissions
 */
export function isSuperadminFromWhoami(user: WhoamiResponse | null, selectedRoleId?: string | null): boolean {
  return hasWhoamiPermission(user, "System", "Superadmin", "Manage", selectedRoleId);
}

