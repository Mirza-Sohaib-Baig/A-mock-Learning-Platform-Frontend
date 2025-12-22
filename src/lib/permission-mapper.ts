import { Permission, ApiPermission } from "@/types/permission";

// Frontend permission structure - now dynamic based on modules and actions
interface PermissionState {
  [action: string]: boolean; // Dynamic actions: Create, View, Edit, List, Enroll, Delete, Take, Grade, etc.
}

interface FrontendPermissions {
  [module: string]: {
    [functionName: string]: PermissionState;
  };
}

// Helper function to get unique modules from permissions
export function getUniqueModules(permissions: ApiPermission[]): string[] {
  return [...new Set(permissions.map(p => p.module))];
}

// Helper function to get functions for a specific module
export function getFunctionsForModule(permissions: ApiPermission[], module: string): string[] {
  return [...new Set(permissions.filter(p => p.module === module).map(p => p.function))];
}

// Helper function to get actions for a specific module and function
export function getActionsForModuleFunction(permissions: ApiPermission[], module: string, functionName: string): string[] {
  return [...new Set(permissions.filter(p => p.module === module && p.function === functionName).map(p => p.action))];
}

/**
 * Convert frontend permissions structure to backend permission IDs
 */
export function mapPermissionsToIds(
  permissions: FrontendPermissions,
  availablePermissions: ApiPermission[]
): string[] {
  const selectedPermissionIds: string[] = [];

  // Iterate through frontend permissions and collect selected ones
  Object.entries(permissions).forEach(([module, functions]) => {
    Object.entries(functions).forEach(([functionName, permissionState]) => {
      Object.entries(permissionState).forEach(([action, isSelected]) => {
        if (isSelected) {
          // Find the permission that matches module, function, and action
          // Convert frontend action to capitalized format to match API
          const capitalizedAction = action.charAt(0).toUpperCase() + action.slice(1);
          
          const permission = availablePermissions.find(
            p => p.module === module && p.function === functionName && p.action === capitalizedAction
          );
          
          if (permission) {
            selectedPermissionIds.push(permission.id);
          }
        }
      });
    });
  });

  return selectedPermissionIds;
}

/**
 * Convert frontend permissions structure to backend permissions object format
 */
export function mapPermissionsToBackendFormat(
  permissions: FrontendPermissions
): {
  [module: string]: {
    [functionName: string]: {
      [action: string]: boolean;
    };
  };
} {
  const backendPermissions: {
    [module: string]: {
      [functionName: string]: {
        [action: string]: boolean;
      };
    };
  } = {};

  Object.entries(permissions).forEach(([module, functions]) => {
    backendPermissions[module] = {};
    Object.entries(functions).forEach(([functionName, permissionState]) => {
      backendPermissions[module][functionName] = {};
      // Convert all actions dynamically (capitalize first letter to match backend format)
      Object.entries(permissionState).forEach(([action, value]) => {
        const capitalizedAction = action.charAt(0).toUpperCase() + action.slice(1);
        backendPermissions[module][functionName][capitalizedAction] = value || false;
      });
    });
  });

  return backendPermissions;
}

/**
 * Convert backend permissions to frontend structure
 */
export function mapPermissionsToFrontend(
  permissions: ApiPermission[] | {
    [module: string]: {
      [functionName: string]: {
        [action: string]: boolean;
      };
    };
  } | null | undefined
): FrontendPermissions {
  // Handle null/undefined permissions
  if (!permissions) {
    return {};
  }

  // If permissions is already in frontend format, return it directly
  if (typeof permissions === 'object' && !Array.isArray(permissions)) {
    const frontendPermissions: FrontendPermissions = {};
    
    Object.entries(permissions).forEach(([module, functions]) => {
      frontendPermissions[module] = {};
      Object.entries(functions).forEach(([functionName, actions]) => {
        frontendPermissions[module][functionName] = {};
        // Convert all actions dynamically (lowercase to match frontend format)
        Object.entries(actions as Record<string, boolean>).forEach(([action, value]) => {
          const lowercasedAction = action.charAt(0).toLowerCase() + action.slice(1);
          frontendPermissions[module][functionName][lowercasedAction] = value || false;
        });
      });
    });
    
    return frontendPermissions;
  }

  // Handle array format (legacy)
  const frontendPermissions: FrontendPermissions = {};

  (permissions as ApiPermission[]).forEach((permission) => {
    if (!frontendPermissions[permission.module]) {
      frontendPermissions[permission.module] = {};
    }
    
    if (!frontendPermissions[permission.module][permission.function]) {
      frontendPermissions[permission.module][permission.function] = {};
    }

    // Set the specific action to true (lowercase to match frontend format)
    const action = permission.action.charAt(0).toLowerCase() + permission.action.slice(1);
    frontendPermissions[permission.module][permission.function][action] = true;
  });

  return frontendPermissions;
}

/**
 * Initialize empty permissions structure based on available permissions
 */
export function initializeEmptyPermissions(availablePermissions: ApiPermission[]): FrontendPermissions {
  const emptyPermissions: FrontendPermissions = {};

  availablePermissions.forEach((permission) => {
    if (!emptyPermissions[permission.module]) {
      emptyPermissions[permission.module] = {};
    }
    
    if (!emptyPermissions[permission.module][permission.function]) {
      emptyPermissions[permission.module][permission.function] = {};
    }
    
    // Initialize all actions for this function dynamically
    const action = permission.action.charAt(0).toLowerCase() + permission.action.slice(1);
    emptyPermissions[permission.module][permission.function][action] = false;
  });

  return emptyPermissions;
} 