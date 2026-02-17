/**
 * Generate menu based on new whoami permission structure
 * File: src/lib/whoami-menu.ts
 */

import { Menu } from "@/types/menues";
import { WhoamiResponse } from "@/types/whoami";
import {
  canViewUsers,
  canViewCourses,
  canViewAssessments,
  canViewResources,
  canViewEvents,
  canViewReports,
  canViewRRI,
  canViewOrganizations,
  canViewDashboard,
  canViewCaseManagement,
  getDashboardRouteFromWhoami,
  hasWhoamiPermission,
} from "@/lib/whoami-permissions";
import { getDefaultRole } from "@/lib/role-utils";

export interface MenuItem extends Menu {
  children?: MenuItem[];
}

/**
 * Deduplicate menu items based on name and path
 * Prevents duplicate menu items when multiple roles have same permissions
 */
function deduplicateMenuItems(items: MenuItem[]): MenuItem[] {
  const seen = new Set<string>();
  const deduplicated: MenuItem[] = [];

  for (const item of items) {
    // Create a unique key based on name and path
    const key = `${item.name}:${item.path}`;
    
    if (!seen.has(key)) {
      seen.add(key);
      
      // Recursively deduplicate children if they exist
      if (item.children && item.children.length > 0) {
        const deduplicatedChildren = deduplicateMenuItems(item.children);
        deduplicated.push({
          ...item,
          children: deduplicatedChildren,
        });
      } else {
        deduplicated.push(item);
      }
    }
  }

  return deduplicated;
}

/**
 * Generate menu items based on whoami permissions
 * This replaces the old permission-based menu generation
 * If selectedRoleId is provided, only use that role's permissions
 */
export function generateMenuFromWhoami(user: WhoamiResponse | null, selectedRoleId?: string | null): MenuItem[] {
  if (!user) {
    return [];
  }

  // PRIORITY FIX: Ensure selectedRoleId is set to prevent duplicate menu items
  // If selectedRoleId is null and user has roles, select default role
  let finalSelectedRoleId = selectedRoleId;
  if (!finalSelectedRoleId && user.roles && user.roles.length > 0) {
    const defaultRole = getDefaultRole(user.roles);
    if (defaultRole) {
      finalSelectedRoleId = defaultRole.id;
    }
  }

  const menuItems: MenuItem[] = [];
  const dashboardRoute = getDashboardRouteFromWhoami(user, finalSelectedRoleId);
  
  // Determine dashboard type - separate instructor from admin for proper path handling
  // Use finalSelectedRoleId to ensure only selected role's permissions are checked
  // Priority order: Superadmin > Admin > Instructor > Learner/Coach
  // If multiple dashboard types exist, select based on priority to prevent duplicate menus
  const isSuperadminDashboard = hasWhoamiPermission(user, "Dashboard", "Superadmin", "View", finalSelectedRoleId);
  const isAdminDashboard = hasWhoamiPermission(user, "Dashboard", "Admin", "View", finalSelectedRoleId) && !isSuperadminDashboard;
  const isInstructorDashboard = hasWhoamiPermission(user, "Dashboard", "Instructor", "View", finalSelectedRoleId) && 
                                 !isSuperadminDashboard && !isAdminDashboard;
  const isLearnerDashboard = (hasWhoamiPermission(user, "Dashboard", "Learner", "View", finalSelectedRoleId) ||
                              hasWhoamiPermission(user, "Dashboard", "Coach", "View", finalSelectedRoleId)) &&
                             !isSuperadminDashboard && !isAdminDashboard && !isInstructorDashboard;
  const isCustomRole = !isSuperadminDashboard && !isAdminDashboard && !isInstructorDashboard && !isLearnerDashboard;

  // Home - Based on Dashboard permissions
  if (canViewDashboard(user, finalSelectedRoleId)) {
    menuItems.push({
      name: "Home",
      icon: "Home",
      path: dashboardRoute || "/home",
    });
  }

  // Instructor Dashboard Menu Items - Separate from admin for proper paths
  if (isInstructorDashboard) {
    // My Learner - only show if user has "My Learner".Learner.View (whoami: "My Learner": { "Learner": { "View": true } })
    if (hasWhoamiPermission(user, "My Learner", "Learner", "View", finalSelectedRoleId)) {
      menuItems.push({
        name: "My Learner",
        icon: "GraduationCap",
        path: "/instructor/learners",
      });
    }

    // Users - Only show if user has Users.Account.View (for managing students)
    if (hasWhoamiPermission(user, "Users", "Account", "View", finalSelectedRoleId)) {
      const userChildren: MenuItem[] = [];

      // Add "Manage Students" if user can view accounts
      if (hasWhoamiPermission(user, "Users", "Account", "View", finalSelectedRoleId)) {
        userChildren.push({
          name: "Manage Students",
          path: "/instructor/users",
        });
      }

      // Add "Student Progress" if user can view progress (check for progress-related permissions)
      // Note: Progress permission might be under Users.Profile or a separate function
      if (hasWhoamiPermission(user, "Users", "Profile", "View", finalSelectedRoleId)) {
        userChildren.push({
          name: "Student Progress",
          path: "/instructor/users/progress",
        });
      }

      menuItems.push({
        name: "Users",
        icon: "Users",
        path: userChildren.length > 0 ? "" : "/instructor/users",
        children: userChildren.length > 0 ? userChildren : undefined,
      });
    }

    // Courses - Check Course.Courses.View
    if (canViewCourses(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Courses",
        icon: "Book",
        path: "/instructor/courses",
      });
    }

    // Assessments - Check Assessment.Assessments.View
    if (canViewAssessments(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Assessments",
        icon: "FileText",
        path: "/instructor/exams",
      });
    }

    // Resources - Check Course.Resources.View (via updated helper)
    if (canViewResources(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Resources",
        icon: "Bookmark",
        path: "/instructor/resources",
      });
    }

    // Events & Sessions - Check Event.Events.View
    if (canViewEvents(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Events & Sessions",
        icon: "CalendarCheck",
        path: "/instructor/events",
      });
    }

    // Resilience Readiness Index - Check RRI.RRI.View
    if (canViewRRI(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Resilience Readiness Index",
        icon: "Shield",
        path: "/instructor/rq-resilience",
      });
    }

    // Reports & Analytics - Check Report.Reports.View
    if (canViewReports(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Reports & Analytics",
        icon: "BarChart3",
        path: "/instructor/reports",
      });
    }

    // Case Management - Check Case.CaseManagement.View
    if (canViewCaseManagement(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Case Management",
        icon: "Files",
        path: "/instructor/cases",
      });
    }
  }

  // Admin/Superadmin Dashboard Menu Items
  if (isSuperadminDashboard || isAdminDashboard) {
    // Users - Check Users module View permissions
    if (canViewUsers(user, finalSelectedRoleId)) {
      const userChildren: MenuItem[] = [];

      // Add "Manage Users" if user can view accounts
      if (hasWhoamiPermission(user, "Users", "Account", "View", finalSelectedRoleId)) {
        userChildren.push({
          name: "Manage Users",
          path: "/admin/users",
        });
      }

      // Add "Roles & Permissions" if user can view roles
      if (hasWhoamiPermission(user, "Users", "Roles", "View", finalSelectedRoleId)) {
        userChildren.push({
          name: "Roles & Permissions",
          path: "/admin/users/roles-permissions",
        });
      }

      // Add "Organizations" if user can view organizations
      if (canViewOrganizations(user, finalSelectedRoleId)) {
        userChildren.push({
          name: "Organizations",
          path: "/admin/organizations",
        });
      }

      menuItems.push({
        name: "Users",
        icon: "Users",
        path: userChildren.length > 0 ? "" : "/admin/users",
        children: userChildren.length > 0 ? userChildren : undefined,
      });
    }

    // Courses - Check Course.Courses.View
    if (canViewCourses(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Courses",
        icon: "Book",
        path: "/admin/courses",
      });
    }

    // Assessments - Check Assessment.Assessments.View
    if (canViewAssessments(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Assessments",
        icon: "FileText",
        path: "/admin/exams",
      });
    }

    // Resources - For admin, only check Resources.Resource.View (not Courses.Content.View)
    if (hasWhoamiPermission(user, "Resources", "Resource", "View", finalSelectedRoleId)) {
      menuItems.push({
        name: "Resources",
        icon: "Bookmark",
        path: "/admin/resources",
      });
    }

    // Events & Sessions - Check Event.Events.View
    if (canViewEvents(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Events & Sessions",
        icon: "CalendarCheck",
        path: "/admin/events",
      });
    }

    // Resilience Readiness Index - Check RRI.RRI.View
    if (canViewRRI(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Resilience Readiness Index",
        icon: "Shield",
        path: "/admin/rq-resilience",
      });
    }

    // Reports & Analytics - Check Report.Reports.View
    if (canViewReports(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Reports & Analytics",
        icon: "BarChart3",
        path: "/admin/reports",
      });
    }

    // Case Management - Check Case.CaseManagement.View
    if (canViewCaseManagement(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Case Management",
        icon: "Files",
        path: "/admin/cases",
      });
    }
  }

  // Learner/Coach Dashboard Menu Items
  if (isLearnerDashboard) {
    // Courses - Check Course.Courses.View
    if (canViewCourses(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Courses",
        icon: "Book",
        path: "/courses",
      });
    }

    // Resources - For learners, only check Resources.Resource.View (not Courses.Content.View)
    if (hasWhoamiPermission(user, "Resources", "Resource", "View", finalSelectedRoleId)) {
      menuItems.push({
        name: "Resources",
        icon: "Bookmark",
        path: "/resources",
      });
    }

    // Assessments - Check Assessments.Assessment.View
    if (canViewAssessments(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Assessments",
        icon: "FileText",
        path: "/exams",
      });
    }

    // Events & Sessions - Check Event.Events.View
    if (canViewEvents(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Events & Sessions",
        icon: "CalendarCheck",
        path: "/events",
      });
    }

    // Resilience Readiness Index - Check RRI.RRI.View
    if (canViewRRI(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Resilience Readiness Index",
        icon: "Shield",
        path: "/rq-resilience",
      });
    }
  }

  // Custom Role Dashboard Menu Items - Permissions-based menu generation
  if (isCustomRole) {
    // Users - Check Users module View permissions
    if (canViewUsers(user, finalSelectedRoleId)) {
      const userChildren: MenuItem[] = [];

      // Add "Manage Users" if user can view accounts
      if (hasWhoamiPermission(user, "Users", "Account", "View", finalSelectedRoleId)) {
        userChildren.push({
          name: "Manage Users",
          path: "/dashboard/users",
        });
      }

      // Add "Roles & Permissions" if user can view roles
      if (hasWhoamiPermission(user, "Users", "Roles", "View", finalSelectedRoleId)) {
        userChildren.push({
          name: "Roles & Permissions",
          path: "/dashboard/users/roles-permissions",
        });
      }

      // Add "Organizations" if user can view organizations
      if (canViewOrganizations(user, finalSelectedRoleId)) {
        userChildren.push({
          name: "Organizations",
          path: "/dashboard/organizations",
        });
      }

      menuItems.push({
        name: "Users",
        icon: "Users",
        path: userChildren.length > 0 ? "" : "/dashboard/users",
        children: userChildren.length > 0 ? userChildren : undefined,
      });
    }

    // Courses - Check Course.Courses.View
    if (canViewCourses(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Courses",
        icon: "Book",
        path: "/dashboard/courses",
      });
    }

    // Assessments - Check Assessment.Assessments.View
    if (canViewAssessments(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Assessments",
        icon: "FileText",
        path: "/dashboard/exams",
      });
    }

    // Resources - Check Resource.Resources.View
    if (canViewResources(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Resources",
        icon: "Bookmark",
        path: "/dashboard/resources",
      });
    }

    // Events & Sessions - Check Event.Events.View
    if (canViewEvents(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Events & Sessions",
        icon: "CalendarCheck",
        path: "/dashboard/events",
      });
    }

    // Resilience Readiness Index - Check RRI.RRI.View
    if (canViewRRI(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Resilience Readiness Index",
        icon: "Shield",
        path: "/dashboard/rq-resilience",
      });
    }

    // Reports & Analytics - Check Report.Reports.View
    if (canViewReports(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Reports & Analytics",
        icon: "BarChart3",
        path: "/dashboard/reports",
      });
    }

    // Case Management - Check Case.CaseManagement.View
    if (canViewCaseManagement(user, finalSelectedRoleId)) {
      menuItems.push({
        name: "Case Management",
        icon: "Files",
        path: "/dashboard/cases",
      });
    }
  }

  // Deduplicate menu items to prevent duplicates
  return deduplicateMenuItems(menuItems);
}

