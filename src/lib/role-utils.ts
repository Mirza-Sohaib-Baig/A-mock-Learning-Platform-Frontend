import { Permission, Role, User } from "@/common/enums/role.enum";

/**
 * Role utility functions matching backend RBAC system
 * File: src/lib/role-utils.ts
 */

/**
 * Check if user has instructor role
 */
export const isInstructorRole = (roles: string[]): boolean => {
  return roles.includes(Role.Instructor);
};

/**
 * Check if user has learner role
 */
export const isLearnerRole = (roles: string[]): boolean => {
  return (
    roles.includes(Role.Learner) ||
    roles.includes(Role.Student) ||
    roles.includes(Role.StudentUpper)
  );
};

/**
 * Check if user has superadmin role
 */
export const isSuperadminRole = (roles: string[]): boolean => {
  return roles.includes(Role.SuperAdmin);
};

/**
 * Check if user has admin role (non-learner, non-superadmin)
 */
export const isAdminRole = (roles: string[]): boolean => {
  return (
    roles.includes(Role.Admin) &&
    !isLearnerRole(roles) &&
    !isSuperadminRole(roles)
  );
};

/**
 * Check if user has editor role
 */
export const isEditorRole = (roles: string[]): boolean => {
  return roles.includes(Role.Editor);
};

/**
 * Check if user has viewer role
 */
export const isViewerRole = (roles: string[]): boolean => {
  return roles.includes(Role.Viewer);
};

/**
 * Check if user has specific permission
 * Uses system.superadmin permission for bypass (not role-based)
 */
export const hasPermission = (user: User, permission: Permission | string): boolean => {
  if (!user || !user.permissions) return false;

  // Superadmin bypass - check system.superadmin permission first
  if (user.permissions.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }

  return user.permissions.includes(permission as string);
};

/**
 * Check if user has any of the specified permissions
 * Uses system.superadmin permission for bypass (not role-based)
 */
export const hasAnyPermission = (
  user: User,
  permissions: (Permission | string)[]
): boolean => {
  if (!user || !user.permissions) return false;

  // Superadmin bypass - check system.superadmin permission first
  if (user.permissions.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }

  return permissions.some((permission) =>
    user.permissions.includes(permission as string)
  );
};

/**
 * Check if user has all of the specified permissions
 * Uses system.superadmin permission for bypass (not role-based)
 */
export const hasAllPermissions = (
  user: User,
  permissions: (Permission | string)[]
): boolean => {
  if (!user || !user.permissions) return false;

  // Superadmin bypass - check system.superadmin permission first
  if (user.permissions.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }

  return permissions.every((permission) =>
    user.permissions.includes(permission as string)
  );
};

/**
 * Check if user can access organization data
 * Uses system.superadmin permission for bypass (not role-based)
 */
export const canAccessOrganization = (
  user: User,
  organizationId: string
): boolean => {
  if (!user || !user.userOrganizations) return false;

  // Superadmin can access all organizations - check permission first
  if (user.permissions?.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }

  // Learners can access all organizations (for courses)
  if (isLearnerRole(user.roles)) {
    return true;
  }

  return user.userOrganizations.some(
    (org) => org.organizationId === organizationId
  );
};

/**
 * Get user's organization IDs
 */
export const getUserOrganizationIds = (user: User): string[] => {
  if (!user || !user.userOrganizations) return [];

  return user.userOrganizations.map((org) => org.organizationId);
};

/**
 * Check if user is admin of any organization
 */
export const isOrganizationAdmin = (user: User): boolean => {
  if (!user || !user.userOrganizations) return false;

  return user.userOrganizations.some((org) => org.isAdmin);
};

/**
 * Get user's primary role (highest privilege)
 */
export const getPrimaryRole = (roles: string[]): string => {
  if (isSuperadminRole(roles)) return Role.SuperAdmin;
  if (isAdminRole(roles)) return Role.Admin;
  if (isInstructorRole(roles)) return Role.Instructor;
  if (isEditorRole(roles)) return Role.Editor;
  if (isViewerRole(roles)) return Role.Viewer;
  if (isLearnerRole(roles)) return Role.Learner;
  return Role.User;
};

/**
 * Check if user can manage users
 */
export const canManageUsers = (user: User): boolean => {
  return (
    hasPermission(user, Permission.USER_ACCOUNT_CREATE) ||
    hasPermission(user, Permission.USER_ACCOUNT_EDIT)
  );
};

/**
 * Check if user can manage courses
 */
export const canManageCourses = (user: User): boolean => {
  return (
    hasPermission(user, Permission.COURSE_CONTENT_CREATE) ||
    hasPermission(user, Permission.COURSE_CONTENT_EDIT)
  );
};

/**
 * Check if user can grade assignments
 */
export const canGradeAssignments = (user: User): boolean => {
  return (
    hasPermission(user, Permission.ASSESSMENT_GRADING_EDIT) ||
    isInstructorRole(user.roles)
  );
};

/**
 * Check if user can view analytics
 */
export const canViewAnalytics = (user: User): boolean => {
  return (
    hasPermission(user, Permission.LEARNER_PROGRESS_VIEW) ||
    isInstructorRole(user.roles) ||
    isAdminRole(user.roles)
  );
};
