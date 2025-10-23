/**
 * Utility functions for role checking
 */

/**
 * Check if user has instructor role
 */
export const isInstructorRole = (roles: string[]): boolean => {
  const instructorRoles = ["instructor", "Instructor", "teacher", "Teacher"];
  return roles.some((role) => instructorRoles.includes(role));
};

/**
 * Check if user has learner role
 */
export const isLearnerRole = (roles: string[]): boolean => {
  const learnerRoles = ["learner", "Learner", "student", "Student"];
  return roles.some((role) => learnerRoles.includes(role));
};

/**
 * Check if user has superadmin role
 */
export const isSuperadminRole = (roles: string[]): boolean => {
  const superadminRoles = [
    "superadmin",
    "Superadmin",
    "super_admin",
    "Super_Admin",
  ];
  return roles.some((role) => superadminRoles.includes(role));
};

/**
 * Check if user has admin role (non-learner, non-superadmin)
 */
export const isAdminRole = (roles: string[]): boolean => {
  return !isLearnerRole(roles) && !isSuperadminRole(roles);
};
