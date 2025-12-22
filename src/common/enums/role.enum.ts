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
 * Matches backend permission naming convention: module.function.action
 */
export enum Permission {
  // System Permissions
  SYSTEM_SUPERADMIN = "system.superadmin",
  SYSTEM_ORGANIZATIONS_ALL = "system.organizations.*",
  SYSTEM_USERS_ALL = "system.users.*",
  SYSTEM_ROLES_ALL = "system.roles.*",
  SYSTEM_SETTINGS_ALL = "system.settings.*",

  // User Module
  USER_ACCOUNT_CREATE = "user.account.create",
  USER_ACCOUNT_VIEW = "user.account.view",
  USER_ACCOUNT_EDIT = "user.account.edit",
  USER_ACCOUNT_DELETE = "user.account.delete",
  USER_ACCOUNT_LIST = "user.account.list",
  USER_ROLE_CREATE = "user.role.create",
  USER_ROLE_VIEW = "user.role.view",
  USER_ROLE_EDIT = "user.role.edit",
  USER_ROLE_DELETE = "user.role.delete",
  USER_ROLE_LIST = "user.role.list",
  USER_PROFILE_VIEW = "user.profile.view",
  USER_PROFILE_EDIT = "user.profile.edit",
  USER_PROFILE_VIEW_OTHERS = "user.profile.view.others",
  USER_PROFILE_EDIT_OTHERS = "user.profile.edit.others",
  // Legacy - keep for backward compatibility during migration
  USER_ROLES_CREATE = "user.roles.create",
  USER_ROLES_VIEW = "user.roles.view",
  USER_ROLES_EDIT = "user.roles.edit",
  USER_ROLES_DELETE = "user.roles.delete",
  USER_COURSES_VIEW = "user.courses.view",
  USER_COURSES_EDIT = "user.courses.edit",

  // Course Module
  COURSE_CREATE = "course.create",
  COURSE_VIEW = "course.view",
  COURSE_EDIT = "course.edit",
  COURSE_DELETE = "course.delete",
  COURSE_LIST = "course.list",
  COURSE_ENROLL = "course.enroll",
  COURSE_PUBLISH = "course.publish",
  COURSE_CONTENT_CREATE = "course.content.create",
  COURSE_CONTENT_VIEW = "course.content.view",
  COURSE_CONTENT_EDIT = "course.content.edit",
  COURSE_CONTENT_DELETE = "course.content.delete",
  COURSE_RESOURCE_CREATE = "course.resource.create",
  COURSE_RESOURCE_VIEW = "course.resource.view",
  COURSE_RESOURCE_EDIT = "course.resource.edit",
  COURSE_RESOURCE_DELETE = "course.resource.delete",
  COURSE_ASSESSMENT_CREATE = "course.assessment.create",
  COURSE_ASSESSMENT_VIEW = "course.assessment.view",
  COURSE_ASSESSMENT_EDIT = "course.assessment.edit",
  COURSE_ASSESSMENT_DELETE = "course.assessment.delete",
  COURSE_ASSESSMENT_TAKE = "course.assessment.take",
  COURSE_ASSESSMENT_GRADE = "course.assessment.grade",
  COURSE_GRADING_VIEW = "course.grading.view",
  COURSE_GRADING_EDIT = "course.grading.edit",
  COURSE_PRICING_VIEW = "course.pricing.view",
  COURSE_PRICING_EDIT = "course.pricing.edit",
  // Legacy - keep for backward compatibility during migration
  COURSE_RESOURCES_CREATE = "course.resources.create",
  COURSE_RESOURCES_VIEW = "course.resources.view",
  COURSE_RESOURCES_EDIT = "course.resources.edit",
  COURSE_RESOURCES_DELETE = "course.resources.delete",
  COURSE_COURSES_VIEW = "course.courses.view",
  COURSE_COURSES_EDIT = "course.courses.edit",

  // Assessment Module
  ASSESSMENT_QUIZ_CREATE = "assessment.quiz.create",
  ASSESSMENT_QUIZ_VIEW = "assessment.quiz.view",
  ASSESSMENT_QUIZ_EDIT = "assessment.quiz.edit",
  ASSESSMENT_QUIZ_DELETE = "assessment.quiz.delete",
  ASSESSMENT_QUIZ_TAKE = "assessment.quiz.take",
  ASSESSMENT_ASSIGNMENT_CREATE = "assessment.assignment.create",
  ASSESSMENT_ASSIGNMENT_VIEW = "assessment.assignment.view",
  ASSESSMENT_ASSIGNMENT_EDIT = "assessment.assignment.edit",
  ASSESSMENT_ASSIGNMENT_DELETE = "assessment.assignment.delete",
  ASSESSMENT_ASSIGNMENT_SUBMIT = "assessment.assignment.submit",
  ASSESSMENT_ASSIGNMENT_GRADE = "assessment.assignment.grade",
  ASSESSMENT_PRACTICUM_CREATE = "assessment.practicum.create",
  ASSESSMENT_PRACTICUM_VIEW = "assessment.practicum.view",
  ASSESSMENT_PRACTICUM_EDIT = "assessment.practicum.edit",
  ASSESSMENT_PRACTICUM_DELETE = "assessment.practicum.delete",
  // Legacy - keep for backward compatibility during migration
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

  // Learner Module
  LEARNER_VIEW = "learner.view",
  LEARNER_PROGRESS_VIEW = "learner.progress.view",
  LEARNER_PROGRESS_EDIT = "learner.progress.edit",
  // Legacy - keep for backward compatibility during migration
  LEARNER_ATTENDANCE_VIEW = "learner.attendance.view",
  LEARNER_GRADES_VIEW = "learner.grades.view",
  LEARNER_INFORMATION_VIEW = "learner.information.view",

  // Coaching Module
  COACHING_VIEW = "coaching.view",
  COACHING_CREATE = "coaching.create",
  COACHING_EDIT = "coaching.edit",
  COACHING_DELETE = "coaching.delete",

  // Organization Module
  ORGANIZATION_VIEW = "organization.view",
  ORGANIZATION_CREATE = "organization.create",
  ORGANIZATION_EDIT = "organization.edit",
  ORGANIZATION_DELETE = "organization.delete",
  ORGANIZATION_SETTINGS_VIEW = "organization.settings.view",
  ORGANIZATION_SETTINGS_EDIT = "organization.settings.edit",

  // Resource Module
  RESOURCE_CREATE = "resource.create",
  RESOURCE_VIEW = "resource.view",
  RESOURCE_EDIT = "resource.edit",
  RESOURCE_DELETE = "resource.delete",
  RESOURCE_LIST = "resource.list",

  // Question Library
  QUESTION_CREATE = "question.create",
  QUESTION_VIEW = "question.view",
  QUESTION_EDIT = "question.edit",
  QUESTION_DELETE = "question.delete",
  QUESTION_LIST = "question.list",

  // AI Module
  AI_GENERATE = "ai.generate",
  AI_VIEW = "ai.view",
  AI_LIST = "ai.list",

  // Exam Module
  EXAM_CREATE = "exam.create",
  EXAM_VIEW = "exam.view",
  EXAM_EDIT = "exam.edit",
  EXAM_DELETE = "exam.delete",
  EXAM_LIST = "exam.list",
  EXAM_TAKE = "exam.take",
  EXAM_GRADE = "exam.grade",

  // Dashboard Permissions (Critical for Routing)
  DASHBOARD_SUPERADMIN_VIEW = "dashboard.superadmin.view",
  DASHBOARD_ADMIN_VIEW = "dashboard.admin.view",
  DASHBOARD_INSTRUCTOR_VIEW = "dashboard.instructor.view",
  DASHBOARD_COACH_VIEW = "dashboard.coach.view",
  DASHBOARD_LEARNER_VIEW = "dashboard.learner.view",

  // System Module (Legacy - keep for backward compatibility)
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
