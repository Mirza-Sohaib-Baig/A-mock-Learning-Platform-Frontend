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
  // Get modules to render in specific order: User, Course, Assessment
  const modulesToRender = useMemo(() => {
    // In edit mode, only show modules that exist in the role's permissions
    if (mode === "edit" && role?.permissions) {
      const roleModules = Object.keys(role.permissions);
      
      // Define the desired order
      const moduleOrder = ['User', 'Course', 'Assessment'];
      
      // Sort modules according to the defined order
      const sortedModules = moduleOrder.filter(module => roleModules.includes(module));
      
      // Add any remaining modules that aren't in the predefined order
      const remainingModules = roleModules.filter(module => !moduleOrder.includes(module));
      
      return [...sortedModules, ...remainingModules];
    }
    
    // In create mode, use all available permissions
    const allModules = getUniqueModules(availablePermissions);
    
    // Define the desired order
    const moduleOrder = ['User', 'Course', 'Assessment'];
    
    // Sort modules according to the defined order
    const sortedModules = moduleOrder.filter(module => allModules.includes(module));
    
    // Add any remaining modules that aren't in the predefined order
    const remainingModules = allModules.filter(module => !moduleOrder.includes(module));
    
    return [...sortedModules, ...remainingModules];
  }, [mode, availablePermissions, role]);

  const getFunctionsForModule = useMemo(() => {
    return (module: string): string[] => {
      // In edit mode, get functions from the role's permissions
      if (mode === "edit" && role?.permissions?.[module]) {
        return Object.keys(role.permissions[module]);
      }
      
      // In create mode, get functions from available permissions
      return getFunctionsForModuleUtil(availablePermissions, module);
    };
  }, [mode, availablePermissions, role]);

  return {
    modulesToRender,
    getFunctionsForModule,
  };
} 