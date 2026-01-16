import { useMemo } from "react";
import { getUniqueModules, getFunctionsForModule as getFunctionsForModuleUtil } from "@/lib/permission-mapper";
import { ApiPermission } from "@/types/permission";
import { RoleWithPermissions } from "@/types/permission";

interface UsePermissionRenderingProps {
  mode: "create" | "edit";
  availablePermissions: ApiPermission[];
  role?: RoleWithPermissions | null;
  rolePermissionsFromApi?: ApiPermission[];
}

export function usePermissionRendering({
  mode,
  availablePermissions,
  role,
  rolePermissionsFromApi = [],
}: UsePermissionRenderingProps) {
  // Merge availablePermissions with rolePermissionsFromApi to include any extra permissions
  const allPermissionsForRendering = useMemo(() => {
    const permissionMap = new Map<string, ApiPermission>();
    
    // Add all available permissions
    availablePermissions.forEach(perm => {
      permissionMap.set(perm.id, perm);
    });
    
    // Add role permissions from API (may include extra permissions not in availablePermissions)
    rolePermissionsFromApi.forEach(perm => {
      if (!permissionMap.has(perm.id)) {
        permissionMap.set(perm.id, perm);
      }
    });
    
    return Array.from(permissionMap.values());
  }, [availablePermissions, rolePermissionsFromApi]);

  // Get modules to render in specific order: User, Course, Assessment
  // In both create and edit mode, show ALL available modules (not just saved ones)
  // Filter out System and Organizations modules as they don't come from APIs
  const modulesToRender = useMemo(() => {
    // Use merged permissions to show all modules (including extra ones from API)
    const allModules = getUniqueModules(allPermissionsForRendering);
    
    // Filter out System and Organizations modules
    const filteredModules = allModules.filter(module => 
      module !== "System" && module !== "Organizations"
    );
    
    // Define the desired order
    const moduleOrder = ['User', 'Course', 'Assessment'];
    
    // Sort modules according to the defined order
    const sortedModules = moduleOrder.filter(module => filteredModules.includes(module));
    
    // Add any remaining modules that aren't in the predefined order
    const remainingModules = filteredModules.filter(module => !moduleOrder.includes(module));
    
    return [...sortedModules, ...remainingModules];
  }, [allPermissionsForRendering]);

  const getFunctionsForModule = useMemo(() => {
    return (module: string): string[] => {
      // Use merged permissions to get all functions for a module (including extra ones)
      return getFunctionsForModuleUtil(allPermissionsForRendering, module);
    };
  }, [allPermissionsForRendering]);

  return {
    modulesToRender,
    getFunctionsForModule,
  };
} 