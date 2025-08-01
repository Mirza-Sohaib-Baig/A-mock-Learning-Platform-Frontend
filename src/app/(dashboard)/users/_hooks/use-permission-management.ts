import { useState, useCallback } from "react";
import { getFunctionsForModule } from "@/lib/permission-mapper";
import { ApiPermission } from "@/types/permission";

interface PermissionState {
  create: boolean;
  view: boolean;
  edit: boolean;
  delete?: boolean;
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
    action: keyof PermissionState,
    value: boolean
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [module]: {
        ...prev[module],
        [functionName]: {
          ...prev[module]?.[functionName],
          ...(action === 'create' && mode === "create" ? { create: value, view: value, edit: value } : { [action]: value }),
        },
      },
    }));
  }, [mode]);

  const handleAllChecked = useCallback((checked: boolean, module: string) => {
    if (mode === "create") {
      const functions = getFunctionsForModule(availablePermissions, module);
      functions.forEach((name) => {
        updatePermission(module, name, "create", checked);
        updatePermission(module, name, "view", checked);
        updatePermission(module, name, "edit", checked);
      });
    }
  }, [mode, availablePermissions, updatePermission]);

  const isAllChecked = useCallback((name: string) => {
    if (mode === "create") {
      const functions = getFunctionsForModule(availablePermissions, name);
      return functions.every((functionName) => {
        return (
          permissions[name]?.[functionName]?.create &&
          permissions[name]?.[functionName]?.view &&
          permissions[name]?.[functionName]?.edit
        );
      });
    }
    return false;
  }, [permissions, availablePermissions, mode]);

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