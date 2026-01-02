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
 * Includes ALL permissions (both true and false) to ensure complete permission state is sent
 * This includes permissions that show "-" in the UI (which are false)
 * Optionally accepts availablePermissions to ensure all permissions are included even if not in state
 */
export function mapPermissionsToBackendFormat(
  permissions: FrontendPermissions,
  availablePermissions?: ApiPermission[]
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

  // If availablePermissions is provided, ensure all permissions are included
  if (availablePermissions && availablePermissions.length > 0) {
    // First, initialize all available permissions as false
    availablePermissions.forEach((permission) => {
      if (!backendPermissions[permission.module]) {
        backendPermissions[permission.module] = {};
      }
      if (!backendPermissions[permission.module][permission.function]) {
        backendPermissions[permission.module][permission.function] = {};
      }
      // Initialize as false - will be overwritten if found in permissions state
      backendPermissions[permission.module][permission.function][permission.action] = false;
    });
  }

  // Iterate through all modules in permissions and update with actual values
  Object.entries(permissions).forEach(([module, functions]) => {
    if (!functions || typeof functions !== 'object') {
      return;
    }
    
    if (!backendPermissions[module]) {
      backendPermissions[module] = {};
    }
    
    // Iterate through all functions in the module
    Object.entries(functions).forEach(([functionName, permissionState]) => {
      if (!permissionState || typeof permissionState !== 'object') {
        return;
      }
      
      if (!backendPermissions[module][functionName]) {
        backendPermissions[module][functionName] = {};
      }
      
      // Iterate through all actions and include ALL permissions (both true and false)
      Object.entries(permissionState).forEach(([action, value]) => {
        // Convert action to backend format (capitalize first letter)
        const capitalizedAction = action.charAt(0).toUpperCase() + action.slice(1);
        // Include all permissions - checked as true, unchecked as false
        backendPermissions[module][functionName][capitalizedAction] = value === true;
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