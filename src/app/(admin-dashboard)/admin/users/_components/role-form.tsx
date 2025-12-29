"use client";

import { useEffect, useRef } from "react";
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
    baseRoleId,
    setBaseRoleId,
    selectedBaseRole,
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
    baseRoleId,
    organizationId,
    mode,
    isSuperadmin,
  });

  // Track initial load in edit mode to prevent base role effect from overwriting saved permissions
  const isInitialLoad = useRef(true);
  const previousBaseRoleId = useRef<string>("");
  const processedRolePermissions = useRef<boolean>(false);
  const previousRoleId = useRef<string>("");
  const lastProcessedPermissionsLength = useRef<number>(0);
  
  // Reset refs when roleId changes
  useEffect(() => {
    if (mode === "edit" && roleId && roleId !== previousRoleId.current) {
      isInitialLoad.current = true;
      processedRolePermissions.current = false;
      previousRoleId.current = roleId;
      lastProcessedPermissionsLength.current = 0;
    }
  }, [mode, roleId]);

  // Initialize permissions when data is available
  useEffect(() => {
    if (availablePermissions && availablePermissions.length > 0) {
      // Skip initialization in create mode if base role is selected (handled by base role effect)
      if (mode === "create" && baseRoleId) {
        return;
      }
      
      // For edit mode, only initialize on initial load (when role data is first loaded)
      // Don't re-run when baseRoleId changes - that's handled by the base role effect
      if (mode === "edit") {
        // Only run on initial load (when isInitialLoad is true)
        if (!isInitialLoad.current) {
          return;
        }
        
        // Wait for role to be available
        if (!role) {
          return;
        }
        
        // Initialize all available permissions as empty (false)
        const initialPerms = initializeEmptyPermissions(availablePermissions);
        
        // First, mark permissions from role.permissions (pehli API - proper permissions)
        if (role.permissions) {
          Object.entries(role.permissions).forEach(([module, functions]) => {
            if (initialPerms[module]) {
              Object.entries(functions).forEach(([functionName, actions]) => {
                if (initialPerms[module][functionName]) {
                  // Convert all actions dynamically and merge
                  Object.entries(actions as Record<string, boolean>).forEach(([action, value]) => {
                    const lowercasedAction = action.charAt(0).toLowerCase() + action.slice(1);
                    // Only set if the action exists in available permissions
                    if (initialPerms[module][functionName].hasOwnProperty(lowercasedAction)) {
                      initialPerms[module][functionName][lowercasedAction] = value || false;
                    }
                  });
                }
              });
            }
          });
        }
        
        // Then, mark permissions from rolePermissionsFromApi (nayi API - extra permissions)
        // Process rolePermissionsFromApi if it's already loaded
        if (rolePermissionsFromApi && rolePermissionsFromApi.length > 0) {
          rolePermissionsFromApi.forEach((perm) => {
            const module = perm.module;
            const functionName = perm.function;
            const action = perm.action.charAt(0).toLowerCase() + perm.action.slice(1);
            
            // Check if this permission exists in availablePermissions structure
            if (initialPerms[module] && initialPerms[module][functionName]) {
              if (initialPerms[module][functionName].hasOwnProperty(action)) {
                // Mark as checked (override if already set from role.permissions)
                initialPerms[module][functionName][action] = true;
              }
            } else {
              // Handle extra permissions that might not be in availablePermissions
              // Add them to the structure
              if (!initialPerms[module]) {
                initialPerms[module] = {};
              }
              if (!initialPerms[module][functionName]) {
                initialPerms[module][functionName] = {};
              }
              initialPerms[module][functionName][action] = true;
            }
          });
          processedRolePermissions.current = true;
        }
        
        setPermissions(initialPerms);
        
        // Mark initial load as complete and store the initial baseRoleId
        isInitialLoad.current = false;
        previousBaseRoleId.current = baseRoleId;
        return;
      }
      
      // For create mode (when base role is not selected), initialize empty permissions
      const initialPerms = initializeEmptyPermissions(availablePermissions);
      setPermissions(initialPerms);
    }
  }, [mode, availablePermissions, role, setPermissions]);
  
  // Separate effect to handle rolePermissionsFromApi when it loads (edit mode only)
  // This handles the case when rolePermissionsFromApi loads after the initial effect
  useEffect(() => {
    if (mode === "edit" && rolePermissionsFromApi && rolePermissionsFromApi.length > 0 && role && availablePermissions && availablePermissions.length > 0) {
      // Check if we've already processed these permissions by comparing length
      // Only process if the length has changed (new data loaded) or we haven't processed yet
      const currentLength = rolePermissionsFromApi.length;
      const shouldProcess = !processedRolePermissions.current || currentLength !== lastProcessedPermissionsLength.current;
      
      if (shouldProcess) {
        // If prevPerms is empty, initialize with availablePermissions first
        let updatedPerms: Record<string, Record<string, Record<string, boolean>>> = {};
        const prevPerms = permissions;
        
        if (Object.keys(prevPerms).length === 0) {
            // Initialize all available permissions as empty (false)
            updatedPerms = initializeEmptyPermissions(availablePermissions);
            
            // First, mark permissions from role.permissions (pehli API - proper permissions)
            if (role.permissions) {
              Object.entries(role.permissions).forEach(([module, functions]) => {
                if (updatedPerms[module]) {
                  Object.entries(functions).forEach(([functionName, actions]) => {
                    if (updatedPerms[module][functionName]) {
                      Object.entries(actions as Record<string, boolean>).forEach(([action, value]) => {
                        const lowercasedAction = action.charAt(0).toLowerCase() + action.slice(1);
                        if (updatedPerms[module][functionName].hasOwnProperty(lowercasedAction)) {
                          updatedPerms[module][functionName][lowercasedAction] = value || false;
                        }
                      });
                    }
                  });
                }
              });
            }
          } else {
            // Deep copy existing permissions
            updatedPerms = JSON.parse(JSON.stringify(prevPerms));
            
            // Ensure all available permissions structure exists
            availablePermissions.forEach((perm) => {
              const module = perm.module;
              const functionName = perm.function;
              const action = perm.action.charAt(0).toLowerCase() + perm.action.slice(1);
              
              if (!updatedPerms[module]) {
                updatedPerms[module] = {};
              }
              if (!updatedPerms[module][functionName]) {
                updatedPerms[module][functionName] = {};
              }
              if (!updatedPerms[module][functionName].hasOwnProperty(action)) {
                updatedPerms[module][functionName][action] = false;
              }
            });
          }
          
          // Now mark all permissions from rolePermissionsFromApi as checked
          rolePermissionsFromApi.forEach((perm) => {
            const module = perm.module;
            const functionName = perm.function;
            const action = perm.action.charAt(0).toLowerCase() + perm.action.slice(1);
            
            // Check if this permission exists in availablePermissions structure
            if (updatedPerms[module] && updatedPerms[module][functionName]) {
              if (updatedPerms[module][functionName].hasOwnProperty(action)) {
                // Mark as checked
                updatedPerms[module][functionName][action] = true;
              } else {
                // Add action if it doesn't exist
                updatedPerms[module][functionName][action] = true;
              }
            } else {
              // Handle extra permissions that might not be in availablePermissions
              // Add them to the structure
              if (!updatedPerms[module]) {
                updatedPerms[module] = {};
              }
              if (!updatedPerms[module][functionName]) {
                updatedPerms[module][functionName] = {};
              }
              updatedPerms[module][functionName][action] = true;
            }
          });
          
          processedRolePermissions.current = true;
          lastProcessedPermissionsLength.current = rolePermissionsFromApi.length;
          setPermissions(updatedPerms);
      }
    }
  }, [mode, rolePermissionsFromApi, role, availablePermissions, setPermissions]);

  // Populate permissions from selected base role (works in both create and edit mode)
  useEffect(() => {
    // Skip if no baseRoleId is selected
    if (!baseRoleId) {
      return;
    }

    // In edit mode, skip on initial load to preserve saved permissions
    // Only run when baseRoleId actually changes (user-initiated change)
    if (mode === "edit") {
      if (isInitialLoad.current) {
        // Store the initial baseRoleId and skip
        previousBaseRoleId.current = baseRoleId;
        return;
      }
      // Only update if baseRoleId has actually changed
      if (baseRoleId === previousBaseRoleId.current) {
        return;
      }
      // Update the previous baseRoleId
      previousBaseRoleId.current = baseRoleId;
    }

    // Wait for selectedBaseRole and permissions to be available
    if (!selectedBaseRole || !selectedBaseRole.permissions || !availablePermissions || availablePermissions.length === 0) {
      return;
    }

    // Update permissions from selected base role
    // Convert base role permissions to frontend format
    const baseRolePermissions = mapPermissionsToFrontend(selectedBaseRole.permissions);
    
    // Initialize with available permissions structure, then populate from base role
    const initialPerms: any = {};
    
    // First, initialize all available permissions as false with dynamic actions
    availablePermissions.forEach((permission) => {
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
    
    // Then, populate from base role permissions
    Object.entries(baseRolePermissions).forEach(([module, functions]) => {
      if (initialPerms[module]) {
        Object.entries(functions).forEach(([functionName, permissionState]) => {
          if (initialPerms[module][functionName]) {
            // Merge all actions from base role
            Object.entries(permissionState).forEach(([action, value]) => {
              initialPerms[module][functionName][action] = value || false;
            });
          }
        });
      }
    });
    
    setPermissions(initialPerms);
  }, [mode, selectedBaseRole, availablePermissions, setPermissions, baseRoleId]);

  // Clear permissions when base role is deselected
  useEffect(() => {
    if (!baseRoleId && availablePermissions && availablePermissions.length > 0) {
      // In edit mode, only clear if this is a user-initiated change (not initial load)
      if (mode === "edit" && isInitialLoad.current) {
        return;
      }
      
      // Clear permissions when base role is deselected (works in both create and edit mode)
      const emptyPerms: any = {};
      availablePermissions.forEach((permission) => {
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
  }, [mode, selectedBaseRole, availablePermissions, setPermissions, baseRoleId]);

  if (!isClient) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-gray-500 dark:text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-gray-500">
          {mode === "create" ? "Loading permissions..." : "Loading role data..."}
        </div>
      </div>
    );
  }

  if (mode === "edit" && !role) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-gray-500">Role not found</div>
      </div>
    );
  }

  // Check if this is a system role (edit mode only)
  const isSystemRole = mode === "edit" && role?.isSystemRole === true;

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-foreground">{headerText}</h5>
        </div>
      </Header>

      <div className="flex flex-col gap-5 p-6 bg-gray-50 dark:bg-background min-h-screen">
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
          
          {/* Base Role Dropdown - Show in both create and edit mode, but hide for system roles */}
          {!isSystemRole && (
            <div className="w-[338px]">
              <label className="block text-sm font-medium text-gray-700 dark:text-foreground mb-2">
                Base Role <span className="text-red-500">*</span>
              </label>
              <Select
                value={baseRoleId}
                onValueChange={(value) => {
                  setBaseRoleId(value);
                  if (errors.baseRoleId) {
                    clearBaseRoleError();
                  }
                }}
                disabled={isSystemRole}
              >
                <SelectTrigger className={`w-full h-9 border rounded-md px-4 text-sm ${
                  errors.baseRoleId 
                    ? "border-red-500 focus:border-red-500 focus:ring-red-500" 
                    : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                }`}>
                  <SelectValue placeholder="Select a base role" />
                </SelectTrigger>
                <SelectContent>
                  {allRoles && allRoles.length > 0 ? (
                    allRoles
                      .filter((role) => role.id) // Only show roles with valid UUID id
                      .map((role) => {
                        const roleId = role.id!; // We know id exists due to filter
                        const roleName = role.name || role.persona || roleId;
                        // Capitalize first letter for display only (actual value remains unchanged)
                        const displayName = roleName.charAt(0).toUpperCase() + roleName.slice(1);
                        return (
                          <SelectItem key={roleId} value={roleId}>
                            {displayName}
                          </SelectItem>
                        );
                      })
                  ) : (
                    <div className="px-2 py-1.5 text-sm text-gray-500 dark:text-muted-foreground">
                      No roles available
                    </div>
                  )}
                </SelectContent>
              </Select>
              {errors.baseRoleId && (
                <p className="mt-1 text-sm text-red-600">{errors.baseRoleId}</p>
              )}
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
                    organizations.map((org) => (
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

        {/* Permission Sections - Only show if base role is selected (create mode) or always show (edit mode) */}
        {(mode === "edit" || (mode === "create" && baseRoleId)) && modulesToRender.map((module) => {
          // Disable all interactions for system roles
          const isDisabled = isSystemRole;
          const isDashboardModule = module === "Dashboard";
          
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
          const dashboardFunctions = isDashboardModule ? getFunctionsForModule(module) : [];
          const selectedDashboard = isDashboardModule 
            ? dashboardFunctions.find((func) => permissions[module]?.[func]?.view === true) || ""
            : "";
          
          return (
            <div key={module} className="w-full">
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
              <div className="bg-white dark:bg-card rounded-lg border border-gray-300 dark:border-border">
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
                          const matchingRole = allRoles.find((role) => {
                            // Only match roles that have a valid UUID id
                            if (!role.id) return false;
                            const roleName = (role.name || role.persona || "").toLowerCase();
                            return roleName === dashboardTypeLower || roleName.includes(dashboardTypeLower);
                          });
                          
                          if (matchingRole && matchingRole.id) {
                            // Only set if we have a valid UUID id
                            setBaseRoleId(matchingRole.id);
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
                          return (
                            <div key={action} className="p-4 border-l border-gray-300 flex justify-center">
                              {hasAction ? (
                                <Checkbox
                                  checked={permissions[module]?.[functionName]?.[action] ?? false}
                                  onCheckedChange={(checked) =>
                                    updatePermission(module, functionName, action, checked as boolean)
                                  }
                                  disabled={isDisabled}
                                  className="w-4 h-4"
                                />
                              ) : (
                                <span className="text-gray-300">-</span>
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
      </div>
    </>
  );
} 