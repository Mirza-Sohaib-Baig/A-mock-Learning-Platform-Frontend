import { Permission, Role } from "@/common/enums/role.enum";
import { Menu } from "@/types/menues";

export interface MenuItem extends Menu {
  children?: MenuItem[];
  requiredPermissions?: Permission[];
  requiredRoles?: string[];
  // New properties for fine-grained control
  viewPermission?: Permission;
  editPermission?: Permission;
  deletePermission?: Permission;
  createPermission?: Permission;
}

export interface UserPermissions {
  roles: string[];
  permissions: string[];
  userOrganizations?: Array<{
    organizationId: string;
    organizationName: string;
    isAdmin: boolean;
    role: string;
    status: string;
  }>;
}

/**
 * Check if user has specific permission
 * Uses system.superadmin permission for bypass (not role-based)
 */
function hasPermission(user: UserPermissions, permission: Permission | string): boolean {
  if (!user || !user.permissions) return false;
  
  // Superadmin bypass - check system.superadmin permission first
  if (user.permissions.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }
  
  return user.permissions.includes(permission as string);
}

/**
 * Check if user has any of the specified permissions
 * Uses system.superadmin permission for bypass (not role-based)
 */
function hasAnyPermission(user: UserPermissions, permissions: (Permission | string)[]): boolean {
  if (!user || !user.permissions) return false;
  
  // Superadmin bypass - check system.superadmin permission first
  if (user.permissions.includes(Permission.SYSTEM_SUPERADMIN)) {
    return true;
  }
  
  return permissions.some(permission => user.permissions.includes(permission as string));
}

/**
 * Generate dynamic sidebar menu based on user permissions
 */
export function generateDynamicMenu(user: UserPermissions): MenuItem[] {
  const menuItems: MenuItem[] = [];

  // Helper function to check if user can access menu item
  const canAccessMenuItem = (item: Partial<MenuItem>): boolean => {
    return hasAnyPermission(user, item.requiredPermissions || []);
  };

  // Home - Always available for authenticated users
  menuItems.push({
    name: "Home",
    icon: "Home",
    path: "/instructor/dashboard",
  });

  // Users - Only if user can view users
  if (canAccessMenuItem({
    requiredPermissions: [
      Permission.USER_ACCOUNT_VIEW,
      Permission.LEARNER_PROGRESS_VIEW
    ]
  })) {
    const userChildren = [];
    
    // Add "Manage Students" if user can view user accounts
    if (hasPermission(user, Permission.USER_ACCOUNT_VIEW)) {
      userChildren.push({
        name: "Manage Students",
        path: "/instructor/users",
      } as MenuItem);
    }
    
    // Add "Student Progress" if user can view progress
    if (hasPermission(user, Permission.LEARNER_PROGRESS_VIEW)) {
      userChildren.push({
        name: "Student Progress",
        path: "/instructor/users/progress",
      } as MenuItem);
    }

    menuItems.push({
      name: "Users",
      icon: "Users",
      path: userChildren.length > 0 ? "" : "/instructor/users",
      children: userChildren.length > 0 ? userChildren : undefined,
      viewPermission: Permission.USER_ACCOUNT_VIEW,
      editPermission: Permission.USER_ACCOUNT_EDIT,
      deletePermission: Permission.USER_ACCOUNT_DELETE,
      createPermission: Permission.USER_ACCOUNT_CREATE,
    });
  }

  // Courses - Fine-grained permission control
  if (canAccessMenuItem({
    requiredPermissions: [
      Permission.COURSE_CONTENT_VIEW,
      Permission.COURSE_COURSES_VIEW
    ]
  })) {
    const courseChildren = [];
    
    // Add "View Courses" if user can view courses
    if (hasPermission(user, Permission.COURSE_COURSES_VIEW)) {
      courseChildren.push({
        name: "View Courses",
        path: "/instructor/courses",
      } as MenuItem);
    }
    
    // Add "Create Course" if user can create courses
    if (hasPermission(user, Permission.COURSE_CONTENT_CREATE)) {
      courseChildren.push({
        name: "Create Course",
        path: "/instructor/courses/create",
      } as MenuItem);
    }
    
    // Add "Manage Courses" if user can edit courses
    if (hasPermission(user, Permission.COURSE_CONTENT_EDIT)) {
      courseChildren.push({
        name: "Manage Courses",
        path: "/instructor/courses/manage",
      } as MenuItem);
    }

    menuItems.push({
      name: "Courses",
      icon: "Book",
      path: courseChildren.length > 0 ? "" : "/instructor/courses",
      children: courseChildren.length > 0 ? courseChildren : undefined,
      viewPermission: Permission.COURSE_COURSES_VIEW,
      editPermission: Permission.COURSE_CONTENT_EDIT,
      deletePermission: Permission.COURSE_CONTENT_DELETE,
      createPermission: Permission.COURSE_CONTENT_CREATE,
    });
  }

  // Assessments - Fine-grained permission control
  if (canAccessMenuItem({
    requiredPermissions: [
      Permission.ASSESSMENT_QUIZZES_VIEW,
      Permission.ASSESSMENT_ASSIGNMENTS_VIEW,
      Permission.ASSESSMENT_GRADING_VIEW
    ]
  })) {
    const assessmentChildren = [];
    
    // Add "View Assignments" if user can view assignments
    if (hasPermission(user, Permission.ASSESSMENT_ASSIGNMENTS_VIEW)) {
      assessmentChildren.push({
        name: "View Assignments",
        path: "/instructor/assessments/assignments",
      } as MenuItem);
    }
    
    // Add "Create Assignment" if user can create assignments
    if (hasPermission(user, Permission.ASSESSMENT_ASSIGNMENTS_CREATE)) {
      assessmentChildren.push({
        name: "Create Assignment",
        path: "/instructor/assessments/assignments/create",
      } as MenuItem);
    }
    
    // Add "Grade Assignments" if user can grade
    if (hasPermission(user, Permission.ASSESSMENT_GRADING_VIEW)) {
      assessmentChildren.push({
        name: "Grade Assignments",
        path: "/instructor/assessments/grading",
      } as MenuItem);
    }
    
    // Add "View Quizzes" if user can view quizzes
    if (hasPermission(user, Permission.ASSESSMENT_QUIZZES_VIEW)) {
      assessmentChildren.push({
        name: "View Quizzes",
        path: "/instructor/assessments/quizzes",
      } as MenuItem);
    }

    menuItems.push({
      name: "Assessments",
      icon: "ClipboardCheck",
      path: assessmentChildren.length > 0 ? "" : "/instructor/assessments",
      children: assessmentChildren.length > 0 ? assessmentChildren : undefined,
      viewPermission: Permission.ASSESSMENT_ASSIGNMENTS_VIEW,
      editPermission: Permission.ASSESSMENT_ASSIGNMENTS_EDIT,
      deletePermission: Permission.ASSESSMENT_ASSIGNMENTS_DELETE,
      createPermission: Permission.ASSESSMENT_ASSIGNMENTS_CREATE,
    });
  }

  // RQ Resilience - Only if user has specific permissions
  if (canAccessMenuItem({
    requiredPermissions: [
      Permission.COURSE_CONTENT_VIEW,
      Permission.ASSESSMENT_GRADING_VIEW
    ]
  })) {
    menuItems.push({
      name: "Resilience Readiness Index™",
      icon: "BarChart3",
      path: "/instructor/rq-resilience",
      viewPermission: Permission.COURSE_CONTENT_VIEW,
      editPermission: Permission.ASSESSMENT_GRADING_EDIT,
    });
  }

  // Resources - Fine-grained permission control
  if (canAccessMenuItem({
    requiredPermissions: [
      Permission.COURSE_RESOURCES_VIEW
    ]
  })) {
    const resourceChildren = [];
    
    // Add "View Resources" if user can view resources
    if (hasPermission(user, Permission.COURSE_RESOURCES_VIEW)) {
      resourceChildren.push({
        name: "View Resources",
        path: "/instructor/resources",
      } as MenuItem);
    }
    
    // Add "Upload Resources" if user can create resources
    if (hasPermission(user, Permission.COURSE_RESOURCES_CREATE)) {
      resourceChildren.push({
        name: "Upload Resources",
        path: "/instructor/resources/upload",
      } as MenuItem);
    }

    menuItems.push({
      name: "Resources",
      icon: "FolderOpen",
      path: resourceChildren.length > 0 ? "" : "/instructor/resources",
      children: resourceChildren.length > 0 ? resourceChildren : undefined,
      viewPermission: Permission.COURSE_RESOURCES_VIEW,
      editPermission: Permission.COURSE_RESOURCES_EDIT,
      deletePermission: Permission.COURSE_RESOURCES_DELETE,
      createPermission: Permission.COURSE_RESOURCES_CREATE,
    });
  }

  // Report & Analytics - Only if user can view analytics
  if (canAccessMenuItem({
    requiredPermissions: [
      Permission.LEARNER_PROGRESS_VIEW,
      Permission.LEARNER_GRADES_VIEW
    ]
  })) {
    menuItems.push({
      name: "Report & Analytics",
      icon: "TrendingUp",
      path: "/instructor/analytics",
      viewPermission: Permission.LEARNER_PROGRESS_VIEW,
    });
  }

  // Event & Sessions - Only if user can view sessions
  if (canAccessMenuItem({
    requiredPermissions: [
      Permission.COURSE_CONTENT_VIEW
    ]
  })) {
    menuItems.push({
      name: "Event & Sessions",
      icon: "CalendarCheck",
      path: "/instructor/sessions",
      viewPermission: Permission.COURSE_CONTENT_VIEW,
    });
  }

  // Chats - Only if user can communicate
  if (canAccessMenuItem({
    requiredPermissions: [
      Permission.LEARNER_INFORMATION_VIEW
    ]
  })) {
    menuItems.push({
      name: "Chats",
      icon: "MessageCircle",
      path: "/instructor/chats",
      viewPermission: Permission.LEARNER_INFORMATION_VIEW,
    });
  }

  // Case Management
  menuItems.push({
    name: "Case Management",
    icon: "Files",
    path: "/instructor/cases",
  });

  return menuItems;
}

/**
 * Get dashboard permission for user (priority order)
 */
function getDashboardPermission(user: UserPermissions): string | null {
  if (!user || !user.permissions) return null;

  // Check in priority order
  if (user.permissions.includes(Permission.DASHBOARD_SUPERADMIN_VIEW)) {
    return Permission.DASHBOARD_SUPERADMIN_VIEW;
  }
  if (user.permissions.includes(Permission.DASHBOARD_ADMIN_VIEW)) {
    return Permission.DASHBOARD_ADMIN_VIEW;
  }
  if (user.permissions.includes(Permission.DASHBOARD_INSTRUCTOR_VIEW)) {
    return Permission.DASHBOARD_INSTRUCTOR_VIEW;
  }
  if (user.permissions.includes(Permission.DASHBOARD_COACH_VIEW)) {
    return Permission.DASHBOARD_COACH_VIEW;
  }
  if (user.permissions.includes(Permission.DASHBOARD_LEARNER_VIEW)) {
    return Permission.DASHBOARD_LEARNER_VIEW;
  }

  return null;
}

/**
 * Generate menu for different user types based on their dashboard permission
 * Permission-based approach (preferred)
 */
export function generateMenuByDashboardPermission(user: UserPermissions): MenuItem[] {
  const dashboardPermission = getDashboardPermission(user);
  
  if (!dashboardPermission) {
    // Fallback to dynamic menu if no dashboard permission
    return generateDynamicMenu(user);
  }

  switch (dashboardPermission) {
    case Permission.DASHBOARD_SUPERADMIN_VIEW:
      return generateSuperAdminMenu(user);
    case Permission.DASHBOARD_ADMIN_VIEW:
      return generateAdminMenu(user);
    case Permission.DASHBOARD_INSTRUCTOR_VIEW:
      return generateInstructorMenu(user);
    case Permission.DASHBOARD_COACH_VIEW:
    case Permission.DASHBOARD_LEARNER_VIEW:
      return generateLearnerMenu(user);
    default:
      return generateDynamicMenu(user);
  }
}

/**
 * Generate menu for different user types based on their primary role
 * @deprecated Use generateMenuByDashboardPermission instead (permission-based)
 * Kept for backward compatibility during migration
 */
export function generateMenuByRole(user: UserPermissions): MenuItem[] {
  // Try permission-based first
  const dashboardPermission = getDashboardPermission(user);
  if (dashboardPermission) {
    return generateMenuByDashboardPermission(user);
  }

  // Fallback to role-based if no dashboard permission
  const primaryRole = getPrimaryRole(user.roles);
  
  switch (primaryRole) {
    case Role.SuperAdmin:
      return generateSuperAdminMenu(user);
    case Role.Admin:
      return generateAdminMenu(user);
    case Role.Instructor:
      return generateInstructorMenu(user);
    case Role.Learner:
    case Role.Student:
    case Role.StudentUpper:
      return generateLearnerMenu(user);
    default:
      return generateDynamicMenu(user);
  }
}

/**
 * Generate SuperAdmin menu with all permissions
 */
function generateSuperAdminMenu(user: UserPermissions): MenuItem[] {
  return [
    {
      name: "Home",
      icon: "Home",
      path: "/admin",
    },
    {
      name: "Users",
      icon: "Users",
      path: "",
      children: [
        {
          name: "Manage Users",
          path: "/admin/users",
        },
        {
          name: "Roles & Permissions",
          path: "/admin/users/roles-permissions",
        },
        {
          name: "Organizations",
          path: "/admin/organizations",
        },
      ],
    },
    {
      name: "Courses",
      icon: "Book",
      path: "/admin/courses",
    },
    {
      name: "Assessments",
      icon: "FileText",
      path: "/admin/exams",
    },
    {
      name: "Resources",
      icon: "Bookmark",
      path: "/admin/resources",
    },
    {
      name: "Events & Sessions",
      icon: "CalendarCheck",
      path: "/admin/events",
    },
    {
      name: "Resilience Readiness Index™",
      icon: "Shield",
      path: "/admin/rq-resilience",
    },
    {
      name: "Reports & Analytics",
      icon: "BarChart3",
      path: "/admin/reports",
    },
    {
      name: "Case Management",
      icon: "Files",
      path: "/admin/cases",
    },
  ];
}

/**
 * Generate Admin menu with organization-scoped permissions
 */
function generateAdminMenu(user: UserPermissions): MenuItem[] {
  return [
    {
      name: "Home",
      icon: "Home",
      path: "/admin",
    },
    {
      name: "Users",
      icon: "Users",
      path: "",
      children: [
        {
          name: "Manage Users",
          path: "/admin/users",
        },
        {
          name: "Roles & Permissions",
          path: "/admin/users/roles-permissions",
        },
      ],
    },
    {
      name: "Courses",
      icon: "Book",
      path: "/admin/courses",
    },
    {
      name: "Assessments",
      icon: "FileText",
      path: "/admin/exams",
    },
    {
      name: "Resources",
      icon: "Bookmark",
      path: "/admin/resources",
    },
    {
      name: "Events & Sessions",
      icon: "CalendarCheck",
      path: "/admin/events",
    },
    {
      name: "Resilience Readiness Index™",
      icon: "Shield",
      path: "/admin/rq-resilience",
    },
    {
      name: "Reports & Analytics",
      icon: "BarChart3",
      path: "/admin/reports",
    },
    {
      name: "Case Management",
      icon: "Files",
      path: "/admin/cases",
    },
  ];
}

/**
 * Generate Instructor menu matching admin structure - all modules visible
 */
function generateInstructorMenu(user: UserPermissions): MenuItem[] {
  return [
    {
      name: "Home",
      icon: "Home",
      path: "/instructor",
    },
    {
      name: "Users",
      icon: "Users",
      path: "",
      children: [
        {
          name: "Manage Students",
          path: "/instructor/users",
        },
        {
          name: "Student Progress",
          path: "/instructor/users/progress",
        },
      ],
    },
    {
      name: "Courses",
      icon: "Book",
      path: "/instructor/courses",
    },
    {
      name: "Exams",
      icon: "FileText",
      path: "/instructor/exams",
    },
    {
      name: "Assessments",
      icon: "ClipboardCheck",
      path: "/instructor/assessments",
    },
    {
      name: "Resources",
      icon: "Bookmark",
      path: "/instructor/resources",
    },
    {
      name: "Resilience Readiness Index™",
      icon: "Shield",
      path: "/instructor/rq-resilience",
    },
    {
      name: "Reports & Analytics",
      icon: "BarChart3",
      path: "/instructor/reports",
    },
    {
      name: "Case Management",
      icon: "Files",
      path: "/instructor/cases",
    },
  ];
}

/**
 * Generate Learner menu with limited permissions
 */
function generateLearnerMenu(user: UserPermissions): MenuItem[] {
  return [
    {
      name: "Home",
      icon: "Home",
      path: "/home",
    },
    {
      name: "Courses",
      icon: "Book",
      path: "/courses",
    },
    {
      name: "Resources",
      icon: "FolderOpen",
      path: "/resources",
    },
    {
      name: "Assessments",
      icon: "FileText",
      path: "/exams",
    },
    // {
    //   name: "Assignments",
    //   icon: "ClipboardCheck",
    //   path: "/assignments",
    // },
    {
      name: "Events & Sessions",
      icon: "CalendarCheck",
      path: "/events",
    },
    // {
    //   name: "Progress",
    //   icon: "TrendingUp",
    //   path: "/home/progress",
    // },
    {
      name: "Chats",
      icon: "MessageCircle",
      path: "/home/chats",
    },
  ];
}

/**
 * Get primary role from user roles
 */
function getPrimaryRole(roles: string[]): string {
  if (roles.includes(Role.SuperAdmin)) return Role.SuperAdmin;
  if (roles.includes(Role.Admin)) return Role.Admin;
  if (roles.includes(Role.Instructor)) return Role.Instructor;
  if (roles.includes(Role.Learner) || roles.includes(Role.Student) || roles.includes(Role.StudentUpper)) return Role.Learner;
  return Role.User;
}

/**
 * Utility function to check user permissions for specific actions
 */
export function getUserPermissionsForMenu(user: UserPermissions, menuItem: MenuItem) {
  return {
    canView: menuItem.viewPermission ? hasPermission(user, menuItem.viewPermission) : true,
    canEdit: menuItem.editPermission ? hasPermission(user, menuItem.editPermission) : false,
    canDelete: menuItem.deletePermission ? hasPermission(user, menuItem.deletePermission) : false,
    canCreate: menuItem.createPermission ? hasPermission(user, menuItem.createPermission) : false,
  };
}