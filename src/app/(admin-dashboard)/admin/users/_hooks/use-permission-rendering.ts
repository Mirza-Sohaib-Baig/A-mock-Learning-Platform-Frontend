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
    const allModules = getUniqueModules(availablePermissions);
    
    // Define the desired order
    const moduleOrder = ['User', 'Course', 'Assessment'];
    
    // Sort modules according to the defined order
    const sortedModules = moduleOrder.filter(module => allModules.includes(module));
    
    // Add any remaining modules that aren't in the predefined order
    const remainingModules = allModules.filter(module => !moduleOrder.includes(module));
    
    return [...sortedModules, ...remainingModules];
  }, [availablePermissions]);

  const getFunctionsForModule = useMemo(() => {
    return (module: string): string[] => {
      return getFunctionsForModuleUtil(availablePermissions, module);
    };
  }, [availablePermissions]);

  return {
    modulesToRender,
    getFunctionsForModule,
  };
} 