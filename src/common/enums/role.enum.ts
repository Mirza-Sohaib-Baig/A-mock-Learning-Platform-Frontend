/**
 * Role enum matching backend RBAC system
 * File: src/common/enums/role.enum.ts
 */
export enum Role {
  User = "user",
  Admin = "admin",
  SuperAdmin = "superadmin",
  Editor = "editor",
  Viewer = "viewer",
  Learner = "learner",
  Student = "student",
  StudentUpper = "Student",
  Instructor = "instructor",
}

/**
 * Permission enum for frontend permission checking
 * File: src/common/enums/permission.enum.ts
 */
export enum Permission {
  // User Module
  USER_ACCOUNT_CREATE = "user.account.create",
  USER_ACCOUNT_VIEW = "user.account.view",
  USER_ACCOUNT_EDIT = "user.account.edit",
  USER_ACCOUNT_DELETE = "user.account.delete",
  USER_ROLES_CREATE = "user.roles.create",
  USER_ROLES_VIEW = "user.roles.view",
  USER_ROLES_EDIT = "user.roles.edit",
  USER_ROLES_DELETE = "user.roles.delete",
  USER_PROFILE_VIEW = "user.profile.view",
  USER_PROFILE_EDIT = "user.profile.edit",
  USER_COURSES_VIEW = "user.courses.view",
  USER_COURSES_EDIT = "user.courses.edit",

  // Course Module
  COURSE_CONTENT_CREATE = "course.content.create",
  COURSE_CONTENT_VIEW = "course.content.view",
  COURSE_CONTENT_EDIT = "course.content.edit",
  COURSE_CONTENT_DELETE = "course.content.delete",
  COURSE_RESOURCES_CREATE = "course.resources.create",
  COURSE_RESOURCES_VIEW = "course.resources.view",
  COURSE_RESOURCES_EDIT = "course.resources.edit",
  COURSE_RESOURCES_DELETE = "course.resources.delete",
  COURSE_ASSESSMENT_CREATE = "course.assessment.create",
  COURSE_ASSESSMENT_VIEW = "course.assessment.view",
  COURSE_ASSESSMENT_EDIT = "course.assessment.edit",
  COURSE_ASSESSMENT_DELETE = "course.assessment.delete",

  // Assessment Module
  ASSESSMENT_QUIZZES_CREATE = "assessment.quizzes.create",
  ASSESSMENT_QUIZZES_VIEW = "assessment.quizzes.view",
  ASSESSMENT_QUIZZES_EDIT = "assessment.quizzes.edit",
  ASSESSMENT_QUIZZES_DELETE = "assessment.quizzes.delete",
  ASSESSMENT_ASSIGNMENTS_CREATE = "assessment.assignments.create",
  ASSESSMENT_ASSIGNMENTS_VIEW = "assessment.assignments.view",
  ASSESSMENT_ASSIGNMENTS_EDIT = "assessment.assignments.edit",
  ASSESSMENT_ASSIGNMENTS_DELETE = "assessment.assignments.delete",
  ASSESSMENT_GRADING_VIEW = "assessment.grading.view",
  ASSESSMENT_GRADING_EDIT = "assessment.grading.edit",

  // Instructor-Specific
  COURSE_COURSES_VIEW = "course.courses.view",
  COURSE_COURSES_EDIT = "course.courses.edit",
  LEARNER_PROGRESS_VIEW = "learner.progress.view",
  LEARNER_ATTENDANCE_VIEW = "learner.attendance.view",
  LEARNER_GRADES_VIEW = "learner.grades.view",
  LEARNER_INFORMATION_VIEW = "learner.information.view",

  // System Module
  SYSTEM_SETTINGS_VIEW = "system.settings.view",
  SYSTEM_SETTINGS_EDIT = "system.settings.edit",
  SYSTEM_LOGS_VIEW = "system.logs.view",
  SYSTEM_BACKUP_CREATE = "system.backup.create",
  SYSTEM_BACKUP_RESTORE = "system.backup.restore",
}

/**
 * User interface matching backend structure
 */
export interface User {
  userId: string;
  email: string;
  username: string;
  imageUrl?: string;
  roles: string[];
  permissions: string[];
  userOrganizations?: UserOrganization[];
}

export interface UserOrganization {
  organizationId: string;
  organizationName: string;
  isAdmin: boolean;
  role: string;
  status: string;
}

/**
 * Auth response interface matching backend
 */
export interface AuthResponse {
  userId: string;
  username: string;
  email: string;
  image: string;
  roles: string[];
  permissions: string[];
  access_token: string;
}
