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

export interface MenuItem extends Menu {
  children?: MenuItem[];
}

/**
 * Generate menu items based on whoami permissions
 * This replaces the old permission-based menu generation
 */
export function generateMenuFromWhoami(user: WhoamiResponse | null): MenuItem[] {
  if (!user) {
    return [];
  }

  const menuItems: MenuItem[] = [];
  const dashboardRoute = getDashboardRouteFromWhoami(user);
  
  // Determine dashboard type - separate instructor from admin for proper path handling
  const isSuperadminDashboard = hasWhoamiPermission(user, "Dashboard", "Superadmin", "View");
  const isAdminDashboard = hasWhoamiPermission(user, "Dashboard", "Admin", "View");
  const isInstructorDashboard = hasWhoamiPermission(user, "Dashboard", "Instructor", "View");
  const isLearnerDashboard = hasWhoamiPermission(user, "Dashboard", "Learner", "View") ||
                             hasWhoamiPermission(user, "Dashboard", "Coach", "View");

  // Home - Based on Dashboard permissions
  if (canViewDashboard(user)) {
    menuItems.push({
      name: "Home",
      icon: "Home",
      path: dashboardRoute || "/home",
    });
  }

  // Instructor Dashboard Menu Items - Separate from admin for proper paths
  if (isInstructorDashboard) {
    // Users - Only show if user has User.Account.View (for managing students)
    if (hasWhoamiPermission(user, "User", "Account", "View")) {
      const userChildren: MenuItem[] = [];

      // Add "Manage Students" if user can view accounts
      if (hasWhoamiPermission(user, "User", "Account", "View")) {
        userChildren.push({
          name: "Manage Students",
          path: "/instructor/users",
        });
      }

      // Add "Student Progress" if user can view progress (check for progress-related permissions)
      if (hasWhoamiPermission(user, "User", "Progress", "View") || 
          hasWhoamiPermission(user, "Learner", "Progress", "View")) {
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
    if (canViewCourses(user)) {
      menuItems.push({
        name: "Courses",
        icon: "Book",
        path: "/instructor/courses",
      });
    }

    // Assessments - Check Assessment.Assessments.View
    if (canViewAssessments(user)) {
      menuItems.push({
        name: "Assessments",
        icon: "FileText",
        path: "/instructor/exams",
      });
    }

    // Resources - Check Course.Resources.View (via updated helper)
    if (canViewResources(user)) {
      menuItems.push({
        name: "Resources",
        icon: "Bookmark",
        path: "/instructor/resources",
      });
    }

    // Events & Sessions - Check Event.Events.View
    if (canViewEvents(user)) {
      menuItems.push({
        name: "Events & Sessions",
        icon: "CalendarCheck",
        path: "/instructor/events",
      });
    }

    // Resilience Readiness Index - Check RRI.RRI.View
    if (canViewRRI(user)) {
      menuItems.push({
        name: "Resilience Readiness Index",
        icon: "Shield",
        path: "/instructor/rq-resilience",
      });
    }

    // Reports & Analytics - Check Report.Reports.View
    if (canViewReports(user)) {
      menuItems.push({
        name: "Reports & Analytics",
        icon: "BarChart3",
        path: "/instructor/reports",
      });
    }

    // Case Management - Check Case.CaseManagement.View
    if (canViewCaseManagement(user)) {
      menuItems.push({
        name: "Case Management",
        icon: "Files",
        path: "/instructor/cases",
      });
    }
  }

  // Admin/Superadmin Dashboard Menu Items
  if (isSuperadminDashboard || isAdminDashboard) {
    // Users - Check User module View permissions
    if (canViewUsers(user)) {
      const userChildren: MenuItem[] = [];

      // Add "Manage Users" if user can view accounts
      if (hasWhoamiPermission(user, "User", "Account", "View")) {
        userChildren.push({
          name: "Manage Users",
          path: "/admin/users",
        });
      }

      // Add "Roles & Permissions" if user can view roles
      if (hasWhoamiPermission(user, "User", "Roles", "View")) {
        userChildren.push({
          name: "Roles & Permissions",
          path: "/admin/users/roles-permissions",
        });
      }

      // Add "Organizations" if user can view organizations
      if (canViewOrganizations(user)) {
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
    if (canViewCourses(user)) {
      menuItems.push({
        name: "Courses",
        icon: "Book",
        path: "/admin/courses",
      });
    }

    // Assessments - Check Assessment.Assessments.View
    if (canViewAssessments(user)) {
      menuItems.push({
        name: "Assessments",
        icon: "FileText",
        path: "/admin/exams",
      });
    }

    // Resources - Check Resource.Resources.View
    if (canViewResources(user)) {
      menuItems.push({
        name: "Resources",
        icon: "Bookmark",
        path: "/admin/resources",
      });
    }

    // Events & Sessions - Check Event.Events.View
    if (canViewEvents(user)) {
      menuItems.push({
        name: "Events & Sessions",
        icon: "CalendarCheck",
        path: "/admin/events",
      });
    }

    // Resilience Readiness Index - Check RRI.RRI.View
    if (canViewRRI(user)) {
      menuItems.push({
        name: "Resilience Readiness Index",
        icon: "Shield",
        path: "/admin/rq-resilience",
      });
    }

    // Reports & Analytics - Check Report.Reports.View
    if (canViewReports(user)) {
      menuItems.push({
        name: "Reports & Analytics",
        icon: "BarChart3",
        path: "/admin/reports",
      });
    }

    // Case Management - Check Case.CaseManagement.View
    if (canViewCaseManagement(user)) {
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
    if (canViewCourses(user)) {
      menuItems.push({
        name: "Courses",
        icon: "Book",
        path: "/courses",
      });
    }

    // Resources - Check Resource.Resources.View
    if (canViewResources(user)) {
      menuItems.push({
        name: "Resources",
        icon: "Bookmark",
        path: "/resources",
      });
    }

    // Assessments - Check Assessment.Assessments.View or Assessment.Quizzes.View
    if (canViewAssessments(user) || hasWhoamiPermission(user, "Assessment", "Quizzes", "View")) {
      menuItems.push({
        name: "Assessments",
        icon: "FileText",
        path: "/exams",
      });
    }

    // Events & Sessions - Check Event.Events.View
    if (canViewEvents(user)) {
      menuItems.push({
        name: "Events & Sessions",
        icon: "CalendarCheck",
        path: "/events",
      });
    }

    // Resilience Readiness Index - Check RRI.RRI.View
    if (canViewRRI(user)) {
      menuItems.push({
        name: "Resilience Readiness Index",
        icon: "Shield",
        path: "/rq-resilience",
      });
    }
  }

  return menuItems;
}

