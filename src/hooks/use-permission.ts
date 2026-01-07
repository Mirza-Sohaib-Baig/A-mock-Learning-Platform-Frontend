"use client";

import { useAuth } from "./use-auth";
import { hasWhoamiPermission, isSuperadminFromWhoami } from "@/lib/whoami-permissions";

/**
 * Generic permission hook that checks permissions from whoami API
 * Returns boolean values for common actions (Create, View, Edit, Delete)
 * 
 * @param module - The module name (e.g., "Case", "User", "Course")
 * @param functionName - The function name (e.g., "CaseManagement", "Account", "Courses")
 * @returns Object with permission checks for Create, View, Edit, Delete actions
 * 
 * @example
 * const { canCreate, canView, canEdit, canDelete, isSuperAdmin } = usePermission("Case", "CaseManagement");
 * if (canCreate) {
 *   // Show create button
 * }
 */
export function usePermission(module: string, functionName: string) {
  const { whoamiUser } = useAuth();
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);

  // Super admin has all permissions
  if (isSuperAdmin) {
    return {
      canCreate: true,
      canView: true,
      canEdit: true,
      canDelete: true,
      isSuperAdmin: true,
    };
  }

  // Check individual permissions
  const canCreate = hasWhoamiPermission(whoamiUser, module, functionName, "Create");
  const canView = hasWhoamiPermission(whoamiUser, module, functionName, "View");
  const canEdit = hasWhoamiPermission(whoamiUser, module, functionName, "Edit");
  const canDelete = hasWhoamiPermission(whoamiUser, module, functionName, "Delete");

  return {
    canCreate,
    canView,
    canEdit,
    canDelete,
    isSuperAdmin: false,
  };
}

/**
 * Generic permission check function (non-hook version)
 * Useful for one-off checks outside of React components
 * 
 * @param whoamiUser - The whoami user object
 * @param module - The module name
 * @param functionName - The function name
 * @param action - The action to check (Create, View, Edit, Delete)
 * @returns boolean indicating if user has the permission
 */
export function checkPermission(
  whoamiUser: any,
  module: string,
  functionName: string,
  action: "Create" | "View" | "Edit" | "Delete"
): boolean {
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);
  
  if (isSuperAdmin) {
    return true;
  }

  return hasWhoamiPermission(whoamiUser, module, functionName, action);
}



