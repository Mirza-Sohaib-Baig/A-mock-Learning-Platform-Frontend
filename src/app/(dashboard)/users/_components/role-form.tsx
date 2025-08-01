"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Header } from "../../_components/header";
import {
  usePermissionManagement,
  useRoleFormState,
  usePermissionRendering,
  useRoleFormValidation,
} from "../_hooks";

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
  });

  // Validation hook
  const {
    errors,
    validateForm,
    clearRoleNameError,
  } = useRoleFormValidation({
    roleName,
  });

  // Initialize permissions when data is available
  useEffect(() => {
    if (mode === "create" && availablePermissions && availablePermissions.length > 0) {
      // For create mode, initialize empty permissions
      const initialPerms: any = {};
      availablePermissions.forEach((permission) => {
        if (!initialPerms[permission.module]) {
          initialPerms[permission.module] = {};
        }
        if (!initialPerms[permission.module][permission.function]) {
          initialPerms[permission.module][permission.function] = {
            create: false,
            view: false,
            edit: false,
          };
        }
      });
      setPermissions(initialPerms);
    } else if (mode === "edit" && role && role.permissions) {
      // For edit mode, convert backend permissions to frontend format
      const initialPerms: any = {};
      Object.entries(role.permissions).forEach(([module, functions]) => {
        initialPerms[module] = {};
        Object.entries(functions).forEach(([functionName, actions]) => {
          initialPerms[module][functionName] = {
            create: actions.Create || false,
            view: actions.View || false,
            edit: actions.Edit || false,
          };
        });
      });
      setPermissions(initialPerms);
    }
  }, [mode, availablePermissions, role, setPermissions]);

  if (!isClient) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-gray-500">Loading...</div>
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

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">{headerText}</h5>
        </div>
      </Header>

      <div className="flex flex-col gap-5 p-6 bg-gray-50 min-h-screen">
        {/* Role Name Input */}
        <div className="w-[338px]">
          <label className="block text-sm font-medium text-gray-700 mb-2">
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

        {/* Permission Sections */}
        {modulesToRender.map((module) => (
          <div key={module} className="w-full">
            <h3 className="text-sm font-semibold text-black mb-4 flex justify-between items-center gap-2">
              <span className="text-gray-500">{module}</span>
              {mode === "create" && (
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
            <div className="bg-white rounded-lg border border-gray-300">
              {/* Header */}
              <div className="grid grid-cols-4 border-b border-gray-300">
                <div className="p-4">
                  <h4 className="text-sm font-semibold text-black">Functions</h4>
                </div>
                <div className="p-4 border-l border-gray-300 text-center">
                  <h4 className="text-sm font-semibold text-black">Create</h4>
                </div>
                <div className="p-4 border-l border-gray-300 text-center">
                  <h4 className="text-sm font-semibold text-black">View</h4>
                </div>
                <div className="p-4 border-l border-gray-300 text-center">
                  <h4 className="text-sm font-semibold text-black">Edit</h4>
                </div>
              </div>

              {/* Function Rows */}
              {getFunctionsForModule(module).map((functionName) => (
                <div
                  key={`${module}-${functionName}`}
                  className="grid grid-cols-4 border-b border-gray-300 last:border-b-0"
                >
                  <div className="p-4">
                    <span className="text-sm text-gray-700">{functionName}</span>
                  </div>
                  <div className="p-4 border-l border-gray-300 flex justify-center">
                    <Checkbox
                      checked={permissions[module]?.[functionName]?.create ?? false}
                      onCheckedChange={(checked) =>
                        updatePermission(module, functionName, "create", checked as boolean)
                      }
                      className="w-4 h-4"
                    />
                  </div>
                  <div className="p-4 border-l border-gray-300 flex justify-center">
                    <Checkbox
                      checked={permissions[module]?.[functionName]?.view ?? false}
                      onCheckedChange={(checked) =>
                        updatePermission(module, functionName, "view", checked as boolean)
                      }
                      className="w-4 h-4"
                    />
                  </div>
                  <div className="p-4 border-l border-gray-300 flex justify-center">
                    <Checkbox
                      checked={permissions[module]?.[functionName]?.edit ?? false}
                      onCheckedChange={(checked) =>
                        updatePermission(module, functionName, "edit", checked as boolean)
                      }
                      className="w-4 h-4"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}

        {/* Submit Button */}
        <div className="flex justify-end mt-6">
          <Button
            onClick={() => handleSubmit(permissions, validateForm)}
            disabled={loading || isSubmitting}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white px-6 py-2 text-sm font-medium"
          >
            {submitText}
          </Button>
        </div>
      </div>
    </>
  );
} 