import { useMemo } from "react";
import { getUniqueModules, getFunctionsForModule as getFunctionsForModuleUtil } from "@/lib/permission-mapper";
import { ApiPermission } from "@/types/permission";
import { RoleWithPermissions } from "@/types/permission";

interface UsePermissionRenderingProps {
  mode: "create" | "edit";
  availablePermissions: ApiPermission[];
  role?: RoleWithPermissions | null;
}

export function usePermissionRendering({
  mode,
  availablePermissions,
  role,
}: UsePermissionRenderingProps) {
  // Get modules to render (create mode uses available permissions, edit mode uses role permissions)
  const modulesToRender = useMemo(() => {
    if (mode === "create") {
      return getUniqueModules(availablePermissions);
    } else {
      return role?.permissions ? Object.keys(role.permissions) : [];
    }
  }, [mode, availablePermissions, role]);

  const getFunctionsForModule = useMemo(() => {
    return (module: string): string[] => {
      if (mode === "create") {
        return getFunctionsForModuleUtil(availablePermissions, module);
      } else {
        return role?.permissions?.[module] ? Object.keys(role.permissions[module]) : [];
      }
    };
  }, [mode, availablePermissions, role]);

  return {
    modulesToRender,
    getFunctionsForModule,
  };
} 