import { useState, useCallback, useRef } from "react";
import { getFunctionsForModule, getActionsForModuleFunction } from "@/lib/permission-mapper";
import { ApiPermission } from "@/types/permission";
import React from "react";

interface PermissionState {
  [action: string]: boolean; // Dynamic actions: create, view, edit, list, enroll, delete, take, grade, etc.
}

interface Permissions {
  [module: string]: {
    [functionName: string]: PermissionState;
  };
}

interface UsePermissionManagementProps {
  mode: "create" | "edit";
  availablePermissions: ApiPermission[];
  initialPermissions?: Permissions;
  baseRolePermissions?: Permissions | React.MutableRefObject<Permissions>; // Permissions from base role to determine which ones should be checkboxes (can be ref to avoid state management)
}

export function usePermissionManagement({
  mode,
  availablePermissions,
  initialPermissions = {},
  baseRolePermissions = {},
}: UsePermissionManagementProps) {
  const [permissions, setPermissions] = useState<Permissions>(initialPermissions);
  
  // Helper to get base role permissions (handles both ref and direct value)
  const getBaseRolePermissions = useCallback((): Permissions => {
    if (baseRolePermissions && 'current' in baseRolePermissions) {
      return baseRolePermissions.current || {};
    }
    return (baseRolePermissions as Permissions) || {};
  }, [baseRolePermissions]);

  const updatePermission = useCallback((
    module: string,
    functionName: string,
    action: string,
    value: boolean
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [module]: {
        ...prev[module],
        [functionName]: {
          ...prev[module]?.[functionName],
          [action]: value,
        },
      },
    }));
  }, []);

  const handleAllChecked = useCallback((checked: boolean, module: string) => {
    const functions = getFunctionsForModule(availablePermissions, module);
    functions.forEach((functionName) => {
      const actions = getActionsForModuleFunction(availablePermissions, module, functionName);
      actions.forEach((action) => {
        const lowercasedAction = action.charAt(0).toLowerCase() + action.slice(1);
        // Only set permissions that exist in base role (have checkboxes, not dashes)
        const basePerms = getBaseRolePermissions();
        const existsInBaseRole = basePerms[module]?.[functionName]?.[lowercasedAction] === true;
        if (existsInBaseRole) {
        updatePermission(module, functionName, lowercasedAction, checked);
        }
      });
    });
  }, [availablePermissions, updatePermission, getBaseRolePermissions]);

  const isAllChecked = useCallback((module: string) => {
    const functions = getFunctionsForModule(availablePermissions, module);
    // Get all permissions that should be checked (only ones that exist in base role)
    const checkablePermissions: Array<{ functionName: string; action: string }> = [];
    functions.forEach((functionName) => {
      const actions = getActionsForModuleFunction(availablePermissions, module, functionName);
      actions.forEach((action) => {
        const lowercasedAction = action.charAt(0).toLowerCase() + action.slice(1);
        // Only check permissions that exist in base role (have checkboxes)
        const basePerms = getBaseRolePermissions();
        const existsInBaseRole = basePerms[module]?.[functionName]?.[lowercasedAction] === true;
        if (existsInBaseRole) {
          checkablePermissions.push({ functionName, action: lowercasedAction });
        }
      });
    });
    
    // If no checkable permissions, return false
    if (checkablePermissions.length === 0) {
      return false;
    }
    
    // Check if all checkable permissions are checked
    return checkablePermissions.every(({ functionName, action }) => {
      return permissions[module]?.[functionName]?.[action] === true;
    });
  }, [permissions, availablePermissions, getBaseRolePermissions]);

  const setPermissionsState = useCallback((newPermissions: Permissions) => {
    setPermissions(newPermissions);
  }, []);

  return {
    permissions,
    updatePermission,
    handleAllChecked,
    isAllChecked,
    setPermissions: setPermissionsState,
  };
} 