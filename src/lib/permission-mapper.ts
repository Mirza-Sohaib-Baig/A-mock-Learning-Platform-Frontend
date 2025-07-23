import { Permission, ApiPermission } from "@/types/permission";

// Frontend permission structure - now dynamic based on modules
interface PermissionState {
  create: boolean;
  view: boolean;
  edit: boolean;
  delete?: boolean; // Optional since UI only shows 3 actions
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
      backendPermissions[module][functionName] = {
        Create: permissionState.create || false,
        View: permissionState.view || false,
        Edit: permissionState.edit || false,
      };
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
        frontendPermissions[module][functionName] = {
          create: actions.Create || false,
          view: actions.View || false,
          edit: actions.Edit || false,
        };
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
      frontendPermissions[permission.module][permission.function] = {
        create: false,
        view: false,
        edit: false,
      };
    }

    // Set the specific action to true
    const action = permission.action.toLowerCase();
    if (action in frontendPermissions[permission.module][permission.function]) {
      (frontendPermissions[permission.module][permission.function] as any)[action] = true;
    }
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
      emptyPermissions[permission.module][permission.function] = {
        create: false,
        view: false,
        edit: false,
      };
    }
  });

  return emptyPermissions;
} 