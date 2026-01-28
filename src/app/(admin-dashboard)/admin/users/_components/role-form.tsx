"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Header } from "@/components/header";
import {
  usePermissionManagement,
  useRoleFormState,
  usePermissionRendering,
  useRoleFormValidation,
} from "../_hooks";
import { mapPermissionsToFrontend, getActionsForModuleFunction, initializeEmptyPermissions } from "@/lib/permission-mapper";
import { BaseRoleMultiSelect } from "./base-role-multi-select";
import { RoleWithPermissions } from "@/types/permission";
import { ApiPermission } from "@/types/permission";
import { BackButton } from "@/app/(auth)/signup/_components/back-button";

interface RoleFormProps {
  mode: "create" | "edit";
  roleId?: string;
  initialRoleName?: string;
  initialPermissions?: any;
}

export default function RoleForm({ 
  mode, 
  roleId, 
  initialRoleName = "", 
  initialPermissions = {} 
}: RoleFormProps) {
  // Use custom hooks for state management
  const {
    roleName,
    setRoleName,
    isClient,
    loading,
    isSubmitting,
    submitText,
    headerText,
    handleSubmit,
    role,
    availablePermissions,
    rolePermissionsFromApi,
    baseRoleIds,
    setBaseRoleIds,
    selectedBaseRole,
    selectedBaseRoles,
    allRoles,
    organizationId,
    setOrganizationId,
    isSuperadmin,
    organizations,
  } = useRoleFormState({
    mode,
    roleId,
    initialRoleName,
    initialPermissions,
  });

  // Track base role permissions to determine which checkboxes to show (use ref to avoid state management)
  // Must be declared before usePermissionManagement hook
  const baseRolePermissions = useRef<Record<string, Record<string, Record<string, boolean>>>>({});

  const {
    permissions,
    updatePermission,
    handleAllChecked,
    isAllChecked,
    setPermissions,
  } = usePermissionManagement({
    mode,
    availablePermissions,
    initialPermissions,
    baseRolePermissions: baseRolePermissions as any, // Pass ref to avoid state management
  });

  const {
    modulesToRender,
    getFunctionsForModule,
  } = usePermissionRendering({
    mode,
    availablePermissions,
    role,
    rolePermissionsFromApi,
  });

  // Validation hook
  const {
    errors,
    validateForm,
    clearRoleNameError,
    clearBaseRoleError,
    clearOrganizationError,
  } = useRoleFormValidation({
    roleName,
    baseRoleIds,
    organizationId,
    mode,
    isSuperadmin,
  });

  // Track initial load in edit mode to prevent base role effect from overwriting saved permissions
  const isInitialLoad = useRef(true);
  const previousBaseRoleIds = useRef<string[]>([]);
  const processedRolePermissions = useRef<boolean>(false);
  const previousRoleId = useRef<string>("");
  const lastProcessedPermissionsLength = useRef<number>(0);
  // Track initial permissions from API to determine which ones should be editable
  const initialPermissionsFromApi = useRef<Record<string, Record<string, Record<string, boolean>>>>({});
  // Track if permissions have been initialized in create mode (to prevent infinite loops)
  const createModeInitialized = useRef<boolean>(false);
  // Track the last processed baseRoleIds to prevent re-processing
  const lastProcessedBaseRoleIds = useRef<string[]>([]);
  
  // Reset refs when roleId changes and invalidate query cache
  useEffect(() => {
    if (mode === "edit" && roleId && roleId !== previousRoleId.current) {
      isInitialLoad.current = true;
      processedRolePermissions.current = false;
      previousRoleId.current = roleId;
      lastProcessedPermissionsLength.current = 0;
      initialPermissionsFromApi.current = {}; // Reset initial permissions
      baseRolePermissions.current = {}; // Reset base role permissions
      // Reset permissions state to empty to prevent showing stale data
      const emptyPerms = initializeEmptyPermissions(availablePermissions);
      setPermissions(emptyPerms);
    }
    // Reset create mode flag when switching modes
    if (mode === "create") {
      createModeInitialized.current = false;
      lastProcessedBaseRoleIds.current = []; // Reset base role tracking
    }
  }, [mode, roleId, availablePermissions, setPermissions]);

  // Reset processedRolePermissions when rolePermissionsFromApi changes (fresh data from API)
  // This ensures we process fresh data when navigating back to the same roleId after an update
  useEffect(() => {
    if (mode === "edit" && roleId && rolePermissionsFromApi && rolePermissionsFromApi.length > 0) {
      // If we have fresh permissions data and it's different from what we've processed, reset the flag
      // This allows the permission processing effect to run again with fresh data
      const currentPermsLength = rolePermissionsFromApi.length;
      // Only reset if the data length has changed (indicating fresh data) or if we haven't processed yet
      // This prevents unnecessary resets when the same data is loaded
      if (currentPermsLength !== lastProcessedPermissionsLength.current) {
        processedRolePermissions.current = false;
        lastProcessedPermissionsLength.current = 0; // Reset to allow processing
      }
    }
  }, [mode, roleId, rolePermissionsFromApi]);

  // Initialize permissions when data is available
  // This is the PRIMARY effect that handles permission initialization from /roles/XXX/permissions API
  useEffect(() => {
    // Only proceed if we have available permissions
    if (!availablePermissions || availablePermissions.length === 0) {
      return;
    }
    
    // Skip initialization in create mode if base roles are selected (handled by base role effect)
    if (mode === "create" && baseRoleIds && baseRoleIds.length > 0) {
      return;
    }
    
      // For edit mode, wait for ALL required data to be available
      if (mode === "edit") {
        // CRITICAL: Wait for API loading to complete before initializing permissions
        // This ensures we don't use stale data from previous navigation
        if (loading) {
          return;
        }
        
        // Only run on initial load (when isInitialLoad is true) or when roleId changes
        // Also allow running if we haven't processed permissions yet (processedRolePermissions is false)
        // This ensures we process fresh data when navigating back to the same roleId
        if (!isInitialLoad.current && previousRoleId.current === roleId && processedRolePermissions.current) {
          return;
        }
        
        // Wait for role to be available with permissions AND ensure it matches current roleId
        if (!role || !role.permissions || role.id !== roleId) {
          return;
        }
        
        // Wait for base roles to be available (from /roles?system_roles=true)
        if (!selectedBaseRoles || selectedBaseRoles.length === 0) {
          return;
        }
        
        // CRITICAL: Wait for rolePermissionsFromApi to load from /roles/XXX/permissions API
        // This is the source of truth for which permissions should be checked
        if (!rolePermissionsFromApi || rolePermissionsFromApi.length === 0) {
          return;
        }
        
        // Store merged base role permissions to determine which checkboxes to show
        // Merge permissions from all selected base roles
        // EXCEPTION: For Dashboard module, only use the FIRST selected base role's dashboard
        const mergedBaseRolePerms: any = {};
        selectedBaseRoles.forEach((baseRole: RoleWithPermissions, index: number) => {
          if (!baseRole.permissions) return;
          const baseRolePerms = mapPermissionsToFrontend(baseRole.permissions);
          Object.entries(baseRolePerms).forEach(([module, functions]) => {
            // For Dashboard module, only use the first base role's permissions
            if (module === "Dashboard" && index > 0) {
              return; // Skip Dashboard permissions from roles after the first one
            }
            
            if (!mergedBaseRolePerms[module]) {
              mergedBaseRolePerms[module] = {};
            }
            Object.entries(functions).forEach(([functionName, permissionState]) => {
              if (!mergedBaseRolePerms[module][functionName]) {
                mergedBaseRolePerms[module][functionName] = {};
              }
              Object.entries(permissionState).forEach(([action, value]) => {
                if (value === true) {
                  mergedBaseRolePerms[module][functionName][action] = true;
                }
              });
            });
          });
        });
        baseRolePermissions.current = JSON.parse(JSON.stringify(mergedBaseRolePerms));
        
        // Use permissions from /roles/XXX/permissions API (rolePermissionsFromApi) - this is the source of truth
        // Convert rolePermissionsFromApi to frontend format
        const rolePerms = mapPermissionsToFrontend(rolePermissionsFromApi);
        
        // Initialize all available permissions as empty (false) first
        const initialPerms = initializeEmptyPermissions(availablePermissions);
        
        // Merge role permissions into initial permissions
        Object.entries(rolePerms).forEach(([module, functions]) => {
          if (!initialPerms[module]) {
            initialPerms[module] = {};
          }
          Object.entries(functions).forEach(([functionName, actions]) => {
            if (!initialPerms[module][functionName]) {
              initialPerms[module][functionName] = {};
            }
            Object.entries(actions).forEach(([action, value]) => {
              initialPerms[module][functionName][action] = value;
            });
          });
        });
        
        // Mark as processed to prevent re-processing
        processedRolePermissions.current = true;
        lastProcessedPermissionsLength.current = Object.keys(rolePerms).length;
        
        // Set permissions state
        setPermissions(initialPerms);
        
        // Store initial permissions from API
        initialPermissionsFromApi.current = JSON.parse(JSON.stringify(initialPerms));
        
        // Mark initial load as complete and track roleId
        isInitialLoad.current = false;
        previousBaseRoleIds.current = baseRoleIds || [];
        previousRoleId.current = roleId || "";
        return;
      }
      
      // For create mode (when base roles are not selected), initialize empty permissions
      // Only initialize once to prevent infinite loops
      if (mode === "create" && (!baseRoleIds || baseRoleIds.length === 0) && !createModeInitialized.current) {
        const initialPerms = initializeEmptyPermissions(availablePermissions);
        setPermissions(initialPerms);
        createModeInitialized.current = true;
      }
  }, [mode, availablePermissions, role, rolePermissionsFromApi, baseRoleIds, selectedBaseRoles, setPermissions, loading]);
  
  // Fallback effect: Handle case where role loads after other dependencies
  // This ensures permissions are set from role.permissions even if the first effect didn't catch it
  useEffect(() => {
    // Only run in edit mode
    if (mode !== "edit") {
      return;
    }
    
    // CRITICAL: Wait for API loading to complete before initializing permissions
    // This ensures we don't use stale data from previous navigation
    if (loading) {
      return;
    }
    
    // Wait for all required data - prioritize role.permissions from /roles/{id}
    // Ensure it's the correct role by checking role.id matches roleId
    if (!role || !role.permissions || !availablePermissions || availablePermissions.length === 0) {
      return;
    }
    
    // Ensure we're processing the correct role
    if (!roleId || role.id !== roleId) {
      return;
    }
    
    // Wait for base roles to be available (from /roles?system_roles=true)
    if (!selectedBaseRoles || selectedBaseRoles.length === 0) {
      return;
    }
    
    // Skip if we've already processed this roleId
    if (previousRoleId.current === roleId && processedRolePermissions.current) {
      return;
    }
    
    // Store merged base role permissions to determine which checkboxes to show
    // Merge permissions from all selected base roles
    // EXCEPTION: For Dashboard module, only use the FIRST selected base role's dashboard
    const mergedBaseRolePerms: any = {};
    selectedBaseRoles.forEach((baseRole: RoleWithPermissions, index: number) => {
      if (!baseRole.permissions) return;
      const baseRolePerms = mapPermissionsToFrontend(baseRole.permissions);
      Object.entries(baseRolePerms).forEach(([module, functions]) => {
        // For Dashboard module, only use the first base role's permissions
        if (module === "Dashboard" && index > 0) {
          return; // Skip Dashboard permissions from roles after the first one
        }
        
        if (!mergedBaseRolePerms[module]) {
          mergedBaseRolePerms[module] = {};
        }
        Object.entries(functions).forEach(([functionName, permissionState]) => {
          if (!mergedBaseRolePerms[module][functionName]) {
            mergedBaseRolePerms[module][functionName] = {};
          }
          Object.entries(permissionState).forEach(([action, value]) => {
            if (value === true) {
              mergedBaseRolePerms[module][functionName][action] = true;
            }
          });
        });
      });
    });
    baseRolePermissions.current = JSON.parse(JSON.stringify(mergedBaseRolePerms));
    
    // Use permissions from /roles/XXX/permissions API (rolePermissionsFromApi) - this is the source of truth
    // Convert rolePermissionsFromApi to frontend format
    const rolePerms = mapPermissionsToFrontend(rolePermissionsFromApi);
    
    // Initialize all available permissions as empty (false)
    const updatedPerms = initializeEmptyPermissions(availablePermissions);
    
    // Merge role permissions into updated permissions
    Object.entries(rolePerms).forEach(([module, functions]) => {
      if (!updatedPerms[module]) {
        updatedPerms[module] = {};
      }
      Object.entries(functions).forEach(([functionName, actions]) => {
        if (!updatedPerms[module][functionName]) {
          updatedPerms[module][functionName] = {};
        }
        Object.entries(actions).forEach(([action, value]) => {
          updatedPerms[module][functionName][action] = value;
        });
      });
    });
    
    // Mark as processed
    processedRolePermissions.current = true;
    lastProcessedPermissionsLength.current = Object.keys(rolePerms).length;
    
    // Set permissions state
    setPermissions(updatedPerms);
    
    // Store initial permissions from API if not already stored
    if (Object.keys(initialPermissionsFromApi.current).length === 0) {
      initialPermissionsFromApi.current = JSON.parse(JSON.stringify(updatedPerms));
    }
    
    // Mark initial load as complete if it wasn't already
    if (isInitialLoad.current) {
      isInitialLoad.current = false;
      previousBaseRoleIds.current = baseRoleIds || [];
    }
    
    // Track the roleId we processed
    previousRoleId.current = roleId || "";
  }, [mode, rolePermissionsFromApi, role, availablePermissions, setPermissions, baseRoleIds, selectedBaseRoles, roleId, loading]);

  // Populate permissions from selected base roles (works in both create and edit mode)
  // Merge permissions from ALL selected base roles
  useEffect(() => {
    // Skip if no baseRoleIds are selected
    if (!baseRoleIds || baseRoleIds.length === 0) {
      return;
    }

    // CRITICAL: Only process if baseRoleIds have actually changed
    // This prevents infinite loops when the effect runs multiple times
    const currentIdsStr = JSON.stringify(baseRoleIds.sort());
    const lastIdsStr = JSON.stringify(lastProcessedBaseRoleIds.current.sort());
    if (currentIdsStr === lastIdsStr) {
      return;
    }

    // In edit mode, skip on initial load to preserve saved permissions from API
    // Only run when baseRoleIds actually change (user-initiated change)
    if (mode === "edit") {
      // CRITICAL: In edit mode, wait for API permissions to load first
      // Don't let base role overwrite permissions until API has loaded
      if (isInitialLoad.current) {
        // Wait for rolePermissionsFromApi to load
        if (!rolePermissionsFromApi || rolePermissionsFromApi.length === 0) {
          // Store the initial baseRoleIds and skip until API loads
          previousBaseRoleIds.current = baseRoleIds;
          return;
        }
        // If API has loaded and we've processed it, then we can proceed
        // But only if baseRoleIds have changed from what was stored
        const previousIdsStr = JSON.stringify(previousBaseRoleIds.current.sort());
        if (currentIdsStr === previousIdsStr) {
          return;
        }
      } else {
        // After initial load, only update if baseRoleIds have actually changed
        const previousIdsStr = JSON.stringify(previousBaseRoleIds.current.sort());
        if (currentIdsStr === previousIdsStr) {
          return;
        }
      }
      // Update the previous baseRoleIds
      previousBaseRoleIds.current = [...baseRoleIds];
    }

    // Wait for selectedBaseRoles and permissions to be available
    if (!selectedBaseRoles || selectedBaseRoles.length === 0 || !availablePermissions || availablePermissions.length === 0) {
      return;
    }

    // Mark that we're processing these baseRoleIds to prevent re-processing
    lastProcessedBaseRoleIds.current = [...baseRoleIds];

    // Merge permissions from ALL selected base roles
    // Initialize with available permissions structure
    const initialPerms: any = {};
    
    // First, initialize all available permissions as false with dynamic actions
    availablePermissions.forEach((permission: ApiPermission) => {
      if (!initialPerms[permission.module]) {
        initialPerms[permission.module] = {};
      }
      if (!initialPerms[permission.module][permission.function]) {
        initialPerms[permission.module][permission.function] = {};
      }
      // Initialize each action dynamically
      const action = permission.action.charAt(0).toLowerCase() + permission.action.slice(1);
      initialPerms[permission.module][permission.function][action] = false;
    });

    // Merge permissions from all selected base roles
    // If a permission exists in multiple roles, it will be checked (union of permissions)
    // EXCEPTION: For Dashboard module, only use the FIRST selected base role's dashboard
    const mergedBaseRolePerms: any = {};
    
    selectedBaseRoles.forEach((baseRole: RoleWithPermissions, index: number) => {
      if (!baseRole.permissions) return;
      
      // Convert base role permissions to frontend format
      const baseRolePerms = mapPermissionsToFrontend(baseRole.permissions);
      
      // Merge permissions from this base role
      Object.entries(baseRolePerms).forEach(([module, functions]) => {
        // For Dashboard module, only use the first base role's permissions
        if (module === "Dashboard" && index > 0) {
          return; // Skip Dashboard permissions from roles after the first one
        }
        
        if (!mergedBaseRolePerms[module]) {
          mergedBaseRolePerms[module] = {};
        }
        Object.entries(functions).forEach(([functionName, permissionState]) => {
          if (!mergedBaseRolePerms[module][functionName]) {
            mergedBaseRolePerms[module][functionName] = {};
          }
          // Merge all actions from this base role (if true in any role, mark as true)
          // For Dashboard, only first role's permissions are used (already filtered above)
          Object.entries(permissionState).forEach(([action, value]) => {
            if (value === true) {
              mergedBaseRolePerms[module][functionName][action] = true;
            }
          });
        });
      });
    });
    
    // Store merged base role permissions in ref to determine which checkboxes to show
    baseRolePermissions.current = JSON.parse(JSON.stringify(mergedBaseRolePerms));
    
    // Populate initial permissions from merged base role permissions
    Object.entries(mergedBaseRolePerms).forEach(([module, functions]) => {
      if (initialPerms[module]) {
        Object.entries(functions as Record<string, any>).forEach(([functionName, permissionState]) => {
          if (initialPerms[module][functionName]) {
            // Merge all actions from merged base roles
            Object.entries(permissionState as Record<string, boolean>).forEach(([action, value]) => {
              if (value === true) {
                initialPerms[module][functionName][action] = true;
              }
            });
          }
        });
      }
    });
    
    setPermissions(initialPerms);
    
    // Update initial permissions from API when base role changes (so new base role permissions become editable)
    initialPermissionsFromApi.current = JSON.parse(JSON.stringify(initialPerms));
    // Mark as initialized in create mode when base roles are selected
    if (mode === "create") {
      createModeInitialized.current = true;
    }
  }, [mode, selectedBaseRoles, availablePermissions, baseRoleIds, rolePermissionsFromApi]);

  // Clear permissions when base roles are deselected
  useEffect(() => {
    if ((!baseRoleIds || baseRoleIds.length === 0) && availablePermissions && availablePermissions.length > 0) {
      // In edit mode, only clear if this is a user-initiated change (not initial load)
      if (mode === "edit" && isInitialLoad.current) {
        return;
      }
      
      // In create mode, only clear if permissions were already initialized
      // This prevents infinite loops when baseRoleIds are empty on initial load
      if (mode === "create" && !createModeInitialized.current) {
        return;
      }
      
      // Only clear if we had baseRoleIds before (user deselected them)
      // Don't clear if baseRoleIds were never set
      if (lastProcessedBaseRoleIds.current.length === 0) {
        return;
      }
      
      // Reset the last processed baseRoleIds
      lastProcessedBaseRoleIds.current = [];
      
      // Clear permissions when base role is deselected (works in both create and edit mode)
      const emptyPerms: any = {};
      availablePermissions.forEach((permission: ApiPermission) => {
        if (!emptyPerms[permission.module]) {
          emptyPerms[permission.module] = {};
        }
        if (!emptyPerms[permission.module][permission.function]) {
          emptyPerms[permission.module][permission.function] = {};
        }
        // Initialize each action dynamically
        const action = permission.action.charAt(0).toLowerCase() + permission.action.slice(1);
        emptyPerms[permission.module][permission.function][action] = false;
      });
      setPermissions(emptyPerms);
    }
  }, [mode, availablePermissions, baseRoleIds]);

  // Check if this is a system role (edit mode only)
  const isSystemRole = mode === "edit" && role?.isSystemRole === true;

  return (
    <>
      <Header>
        {/* <div> */}
        <div className="flex items-center gap-2">
          <BackButton />
          <h5 className="font-semibold text-base text-foreground">{headerText}</h5>
        </div>
      </Header>

      <div className="flex flex-col gap-5 p-6 bg-gray-50 dark:bg-background min-h-screen">
        {/* Show loading state while data is being fetched */}
        {(!isClient || loading) && (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
            <div className="text-gray-500 dark:text-muted-foreground">
              {mode === "create" ? "Loading permissions..." : "Loading role data..."}
            </div>
          </div>
        )}

        {/* Show error state if role not found in edit mode */}
        {isClient && !loading && mode === "edit" && !role && (
          <div className="flex items-center justify-center py-20">
            <div className="text-gray-500">Role not found</div>
          </div>
        )}

        {/* Show form content only when not loading and data is available */}
        {isClient && !loading && (mode === "create" || (mode === "edit" && role)) && (
          <>
            {/* System Role Notice */}
            {isSystemRole && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 mb-4 pointer-events-auto">
                <p className="text-sm text-yellow-800">
                  This is a system role and cannot be edited. All fields are disabled.
                </p>
              </div>
            )}

            <div className={isSystemRole ? 'pointer-events-none opacity-50' : ''}>

        {/* Role Name, Base Role, and Organization Inputs */}
        <div className="flex gap-4 items-start flex-wrap">
          <div className="w-[338px]">
            <label className="block text-sm font-medium text-gray-700 dark:text-foreground mb-2">
              Role Name <span className="text-red-500">*</span>
            </label>
            <Input
              placeholder="Enter Role Name"
              value={roleName}
              onChange={(e) => {
                setRoleName(e.target.value);
                if (errors.roleName) {
                  clearRoleNameError();
                }
              }}
              disabled={isSystemRole}
              className={`w-full h-9 border rounded-md px-4 text-sm placeholder:text-gray-400 ${
                errors.roleName 
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500" 
                  : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
              }`}
            />
            {errors.roleName && (
              <p className="mt-1 text-sm text-red-600">{errors.roleName}</p>
            )}
          </div>
          
          {/* Base Role Multi-Select - Show in both create and edit mode, but hide for system roles */}
          {!isSystemRole && (
            <div className="w-[338px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-foreground mb-2">
                Base Role <span className="text-red-500">*</span>
              </label>
              <BaseRoleMultiSelect
                roles={(allRoles || [])
                  .filter((role) => role.id)
                  .map((role) => ({
                    id: role.id!,
                    name: role.name,
                    persona: (role as any).persona,
                  }))}
                selectedIds={baseRoleIds || []}
                onSelectionChange={(ids) => {
                  setBaseRoleIds(ids);
                  if (errors.baseRoleId) {
                    clearBaseRoleError();
                  }
                }}
                disabled={isSystemRole}
                error={errors.baseRoleId}
              />
            </div>
          )}

          {/* Organization Dropdown - Show for superadmin in both create and edit mode, but hide for system roles */}
          {isSuperadmin && !isSystemRole && (
            <div className="w-[338px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-foreground mb-2">
                Organization <span className="text-red-500">*</span>
              </label>
              <Select
                value={organizationId}
                onValueChange={(value) => {
                  setOrganizationId(value);
                  if (errors.organizationId) {
                    clearOrganizationError();
                  }
                }}
                disabled={isSystemRole}
              >
                <SelectTrigger className={`w-full h-9 border rounded-md px-4 text-sm ${
                  errors.organizationId 
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500" 
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                }`}>
                  <SelectValue placeholder="Select an organization" />
                </SelectTrigger>
                <SelectContent>
                  {organizations && organizations.length > 0 ? (
                    organizations.map((org: { organizationId: string; name: string }) => (
                      <SelectItem key={org.organizationId} value={org.organizationId}>
                        {org.name}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="px-2 py-1.5 text-sm text-gray-500 dark:text-muted-foreground">
                      No organizations available
                    </div>
                  )}
                </SelectContent>
              </Select>
              {errors.organizationId && (
                <p className="mt-1 text-sm text-red-600">{errors.organizationId}</p>
              )}
            </div>
          )}
        </div>

        {/* Permission Sections - Only show if base roles are selected (create mode) or always show (edit mode) */}
        {(mode === "edit" || (mode === "create" && baseRoleIds && baseRoleIds.length > 0)) && modulesToRender.map((module) => {
          // Disable all interactions for system roles
          // Disable Dashboard section in both create and edit mode
          const isDashboardModule = module === "Dashboard";
          const isDisabled = isSystemRole || isDashboardModule;
          
          // Get all unique actions for this module across all functions
          // Always use availablePermissions to get ALL possible actions (both checked and unchecked)
          const allActions = new Set<string>();
          getFunctionsForModule(module).forEach((functionName) => {
            // Always use availablePermissions to get all possible actions
            const actions = getActionsForModuleFunction(availablePermissions, module, functionName);
            actions.forEach((action) => {
              const lowercasedAction = action.charAt(0).toLowerCase() + action.slice(1);
              allActions.add(lowercasedAction);
            });
          });
          const sortedActions = Array.from(allActions).sort();
          
          // For Dashboard module, get the selected dashboard type (function with view enabled)
          // Filter out Superadmin from Dashboard functions
          const dashboardFunctions = isDashboardModule 
            ? getFunctionsForModule(module).filter(func => func !== "Superadmin")
            : [];
          const selectedDashboard = isDashboardModule 
            ? dashboardFunctions.find((func) => permissions[module]?.[func]?.view === true) || ""
            : "";
          
          return (
            <div key={module} className="w-full">
              {isDashboardModule && (
                <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-3">
                  <p className="text-sm text-blue-800">
                    Dashboard section is disabled and cannot be updated.
                  </p>
                </div>
              )}
              <h3 className="text-sm font-semibold text-black dark:text-foreground mb-4 flex justify-between items-center gap-2">
                <span className="text-gray-500 dark:text-muted-foreground">{module}</span>
                {!isDashboardModule && (
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={isAllChecked(module)}
                      onCheckedChange={(checked) =>
                        handleAllChecked(checked as boolean, module)
                      }
                      className="w-4 h-4"
                    />
                    <span className="text-gray-500">All</span>
                  </div>
                )}
              </h3>
              <div className={`bg-white dark:bg-card rounded-lg border border-gray-300 dark:border-border ${isDisabled ? 'opacity-60 pointer-events-none' : ''}`}>
                {/* Header */}
                <div className={`grid border-b border-gray-300`} style={{ gridTemplateColumns: `200px repeat(${sortedActions.length}, 1fr)` }}>
                  <div className="p-4">
                    <h4 className="text-sm font-semibold text-black dark:text-foreground">Functions</h4>
                  </div>
                  {sortedActions.map((action) => (
                    <div key={action} className="p-4 border-l border-gray-300 text-center">
                      <h4 className="text-sm font-semibold text-black dark:text-foreground capitalize">{action}</h4>
                    </div>
                  ))}
                </div>

                {/* Function Rows */}
                {isDashboardModule ? (
                  // Dashboard module: Use radio buttons in a RadioGroup, but keep table structure
                  <RadioGroup
                    value={selectedDashboard}
                    onValueChange={(value) => {
                      if (isDisabled) return; // Prevent changes for system roles
                      
                      // Clear all dashboard permissions first
                      dashboardFunctions.forEach((func) => {
                        // Always use availablePermissions to get all possible actions
                        const functionActions = getActionsForModuleFunction(availablePermissions, module, func);
                        functionActions.forEach((action) => {
                          const lowercasedAction = action.charAt(0).toLowerCase() + action.slice(1);
                          updatePermission(module, func, lowercasedAction, false);
                        });
                      });
                      // Set the selected dashboard's view permission
                      if (value) {
                        updatePermission(module, value, "view", true);
                        
                        // Prepopulate base role based on dashboard type
                        if (allRoles && allRoles.length > 0) {
                          // Try to find a role that matches the dashboard type (case-insensitive)
                          const dashboardTypeLower = value.toLowerCase();
                          const matchingRole = allRoles.find((role: RoleWithPermissions) => {
                            // Only match roles that have a valid UUID id
                            if (!role.id) return false;
                            const roleName = (role.name || role.persona || "").toLowerCase();
                            return roleName === dashboardTypeLower || roleName.includes(dashboardTypeLower);
                          });
                          
                          if (matchingRole && matchingRole.id) {
                            // Only set if we have a valid UUID id
                            setBaseRoleIds([matchingRole.id]);
                            if (errors.baseRoleId) {
                              clearBaseRoleError();
                            }
                          }
                        }
                        
                        // Prepopulate organization for superadmin
                        if (isSuperadmin && organizations && organizations.length > 0) {
                          // Select the first organization if none is selected
                          if (!organizationId) {
                            setOrganizationId(organizations[0].organizationId);
                            if (errors.organizationId) {
                              clearOrganizationError();
                            }
                          }
                        }
                      }
                    }}
                    disabled={isDisabled} // Disable for system roles
                    className="w-full"
                  >
                    {dashboardFunctions.map((functionName) => {
                      // Always use availablePermissions to get all possible actions
                      const functionActions = getActionsForModuleFunction(availablePermissions, module, functionName);
                      const functionActionsLowercased = functionActions.map(a => a.charAt(0).toLowerCase() + a.slice(1));
                      
                      return (
                        <div
                          key={`${module}-${functionName}`}
                          className={`grid border-b border-gray-300 last:border-b-0`}
                          style={{ gridTemplateColumns: `200px repeat(${sortedActions.length}, 1fr)` }}
                        >
                          <div className="p-4">
                            <span className="text-sm text-gray-700 dark:text-foreground">{functionName}</span>
                          </div>
                          {sortedActions.map((action) => {
                            const hasAction = functionActionsLowercased.includes(action);
                            const isViewAction = action === "view";
                            
                            return (
                              <div key={action} className="p-4 border-l border-gray-300 flex justify-center">
                                {hasAction && isViewAction ? (
                                  <RadioGroupItem
                                    value={functionName}
                                    id={`dashboard-${module}-${functionName}`}
                                    disabled={isDisabled}
                                    className="w-4 h-4"
                                  />
                                ) : (
                                  <span className="text-gray-300 dark:text-muted-foreground">-</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      );
                    })}
                  </RadioGroup>
                ) : (
                  // Other modules: Use checkboxes as before
                  getFunctionsForModule(module).map((functionName) => {
                    // Always use availablePermissions to get all possible actions
                    const functionActions = getActionsForModuleFunction(availablePermissions, module, functionName);
                    const functionActionsLowercased = functionActions.map(a => a.charAt(0).toLowerCase() + a.slice(1));
                    
                    return (
                      <div
                        key={`${module}-${functionName}`}
                        className={`grid border-b border-gray-300 last:border-b-0`}
                        style={{ gridTemplateColumns: `200px repeat(${sortedActions.length}, 1fr)` }}
                      >
                        <div className="p-4">
                          <span className="text-sm text-gray-700">{functionName}</span>
                        </div>
                        {sortedActions.map((action) => {
                          const hasAction = functionActionsLowercased.includes(action);
                          const isChecked = permissions[module]?.[functionName]?.[action] ?? false;
                          // Check if this permission exists in base role (from /roles?system_roles=true)
                          // This determines which checkboxes to show
                          const existsInBaseRole = baseRolePermissions.current[module]?.[functionName]?.[action] === true;
                          
                          return (
                            <div key={action} className="p-4 border-l border-gray-300 flex justify-center">
                              {hasAction && existsInBaseRole ? (
                                // Show checkbox if it exists in base role (from /roles?system_roles=true)
                                // Checked state comes from /roles/XXXXX/permissions API
                                <Checkbox
                                  checked={isChecked}
                                  onCheckedChange={(checked) =>
                                    updatePermission(module, functionName, action, checked as boolean)
                                  }
                                  disabled={isDisabled}
                                  className="w-4 h-4"
                                />
                              ) : (
                                // Show non-clickable "-" for permissions that don't exist in base role
                                <span className="text-gray-300 dark:text-muted-foreground">-</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}

            {/* Submit Button */}
            <div className="flex justify-end mt-6">
              <Button
                onClick={() => handleSubmit(permissions, validateForm)}
                disabled={loading || isSubmitting || isSystemRole}
                className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white px-6 py-2 text-sm font-medium"
              >
                {submitText}
              </Button>
            </div>
          </div>
          </>
        )}
      </div>
    </>
  );
} 