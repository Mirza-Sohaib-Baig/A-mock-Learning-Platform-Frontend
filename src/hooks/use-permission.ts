"use client";

import { useAuth } from "./use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission, isSuperadminFromWhoami } from "@/lib/whoami-permissions";

/**
 * Generic permission hook that checks permissions from whoami API
 * Returns boolean values for common actions (Create, View, Edit, Delete)
 * Uses the selected role ID from sidebar to check permissions for the active role
 * 
 * @param module - The module name (e.g., "Cases", "Users", "Courses")
 * @param functionName - The function name (e.g., "Case", "Account", "Course")
 * @returns Object with permission checks for Create, View, Edit, Delete actions
 * 
 * @example
 * const { canCreate, canView, canEdit, canDelete, isSuperAdmin } = usePermission("Cases", "Case");
 * if (canCreate) {
 *   // Show create button
 * }
 */
export function usePermission(module: string, functionName: string) {
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser, selectedRoleId);

  // Super admin has all permissions (check with selected role)
  if (isSuperAdmin) {
    return {
      canCreate: true,
      canView: true,
      canEdit: true,
      canDelete: true,
      isSuperAdmin: true,
    };
  }

  // Check individual permissions for the selected role
  // Note: API uses "Update" instead of "Edit" for edit permissions
  const canCreate = hasWhoamiPermission(whoamiUser, module, functionName, "Create", selectedRoleId);
  const canView = hasWhoamiPermission(whoamiUser, module, functionName, "View", selectedRoleId);
  const canEdit = hasWhoamiPermission(whoamiUser, module, functionName, "Update", selectedRoleId);
  const canDelete = hasWhoamiPermission(whoamiUser, module, functionName, "Delete", selectedRoleId);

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
 * @param action - The action to check (Create, View, Update, Delete)
 * Note: API uses "Update" instead of "Edit"
 * @returns boolean indicating if user has the permission
 */
export function checkPermission(
  whoamiUser: any,
  module: string,
  functionName: string,
  action: "Create" | "View" | "Update" | "Delete" | "Edit"
): boolean {
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);
  
  if (isSuperAdmin) {
    return true;
  }

  // Convert "Edit" to "Update" for backward compatibility
  const apiAction = action === "Edit" ? "Update" : action;

  return hasWhoamiPermission(whoamiUser, module, functionName, apiAction);
}



