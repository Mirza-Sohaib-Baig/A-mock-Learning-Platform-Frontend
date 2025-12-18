import { useState, useCallback } from "react";
import { getFunctionsForModule, getActionsForModuleFunction } from "@/lib/permission-mapper";
import { ApiPermission } from "@/types/permission";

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
}

export function usePermissionManagement({
  mode,
  availablePermissions,
  initialPermissions = {},
}: UsePermissionManagementProps) {
  const [permissions, setPermissions] = useState<Permissions>(initialPermissions);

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
        updatePermission(module, functionName, lowercasedAction, checked);
      });
    });
  }, [availablePermissions, updatePermission]);

  const isAllChecked = useCallback((module: string) => {
    const functions = getFunctionsForModule(availablePermissions, module);
    return functions.every((functionName) => {
      const actions = getActionsForModuleFunction(availablePermissions, module, functionName);
      return actions.every((action) => {
        const lowercasedAction = action.charAt(0).toLowerCase() + action.slice(1);
        return permissions[module]?.[functionName]?.[lowercasedAction] === true;
      });
    });
  }, [permissions, availablePermissions]);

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