"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Header } from "../../_components/header";
import { useRouter } from "next/navigation";
import {
  mapPermissionsToIds,
  initializeEmptyPermissions,
  getUniqueModules,
  getFunctionsForModule,
} from "@/lib/permission-mapper";
import { useRoles, usePermissions } from "@/hooks/use-roles";

interface PermissionState {
  create: boolean;
  view: boolean;
  edit: boolean;
  delete?: boolean;
}

interface Permissions {
  [module: string]: {
    [functionName: string]: PermissionState;
  };
}

export default function NewRole() {
  const router = useRouter();
  const [roleName, setRoleName] = useState("");
  const [permissions, setPermissions] = useState<Permissions>({});
  const { permissions: availablePermissions, loading } = usePermissions();
  const { createRole, isCreating } = useRoles();

  const handleAllChecked = (checked: boolean, module: string) => {
    const functions = getFunctionsForModule(availablePermissions, module);
    functions.forEach((name) => {
      updatePermission(module, name, "create", checked);
      updatePermission(module, name, "view", checked);
      updatePermission(module, name, "edit", checked);
    });
  };

  const isAllChecked = useCallback((name: string) => {
    const functions = getFunctionsForModule(availablePermissions, name);
    return functions.every((functionName) => {
      return (
        permissions[name]?.[functionName]?.create &&
        permissions[name]?.[functionName]?.view &&
        permissions[name]?.[functionName]?.edit
      );
    });
  }, [permissions, availablePermissions]);

  // Initialize permissions when available permissions are loaded
  useEffect(() => {
    if (availablePermissions && availablePermissions.length > 0) {
      setPermissions(initializeEmptyPermissions(availablePermissions));
    }
  }, [availablePermissions]);

  const updatePermission = (
    module: string,
    functionName: string,
    action: keyof PermissionState,
    value: boolean
  ) => {
    // console.log(module, functionName, action, value);
    setPermissions((prev) => ({
      ...prev,
      [module]: {
        ...prev[module],
        [functionName]: {
          ...prev[module]?.[functionName],
          ...(action === 'create' ? { create: value, view: value, edit: value } : { [action]: value }),
        },
      },
    }));
  };

  const handleSubmit = async () => {
    if (!roleName.trim()) {
      return;
    }

    const permissionIds = mapPermissionsToIds(
      permissions,
      availablePermissions
    );

    createRole({
      name: roleName.trim().toLowerCase(),
      permissionIds,
    });

    router.push("/users/roles-permissions");
  };

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">
            Role & Permissions
          </h5>
        </div>
      </Header>

      <div className="flex flex-col gap-5 p-6 bg-gray-50 min-h-screen">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading permissions...</div>
          </div>
        ) : (
          <>
            {/* Role Name Input */}
            <div className="w-[338px]">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role Name
              </label>
              <Input
                placeholder="Enter Role Name"
                value={roleName}
                onChange={(e) => setRoleName(e.target.value)}
                className="w-full h-9 border border-gray-300 rounded-md px-4 text-sm placeholder:text-gray-400"
              />
            </div>

            {/* User Permissions Section */}
            <div className="w-full">
              <h3 className="text-sm font-semibold text-black mb-4 flex justify-between items-center gap-2">
                <span className="text-gray-500">User</span>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={isAllChecked("User")}
                    onCheckedChange={(checked) =>
                      handleAllChecked(checked as boolean, "User")
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-gray-500">All</span>
                </div>
              </h3>
              <div className="bg-white rounded-lg border border-gray-300">
                {/* Header */}
                <div className="grid grid-cols-4 border-b border-gray-300">
                  <div className="p-4">
                    <h4 className="text-sm font-semibold text-black">
                      Functions
                    </h4>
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

                {/* User Function Rows */}
                {getFunctionsForModule(availablePermissions, "User").map(
                  (functionName) => (
                    <div
                      key={`User-${functionName}`}
                      className="grid grid-cols-4 border-b border-gray-300 last:border-b-0"
                    >
                      <div className="p-4">
                        <span className="text-sm text-gray-700">
                          {functionName}
                        </span>
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["User"]?.[functionName]?.create ?? false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "User",
                              functionName,
                              "create",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["User"]?.[functionName]?.view ?? false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "User",
                              functionName,
                              "view",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["User"]?.[functionName]?.edit ?? false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "User",
                              functionName,
                              "edit",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Course Permissions Section */}
            <div className="w-full">
              <h3 className="text-sm font-semibold text-black mb-4 flex justify-between items-center gap-2">
                <span className="text-gray-500">Course</span>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={isAllChecked("Course")}
                    onCheckedChange={(checked) =>
                      handleAllChecked(checked as boolean, "Course")
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-gray-500">All</span>
                </div>
              </h3>
              <div className="bg-white rounded-lg border border-gray-300">
                {/* Header */}
                <div className="grid grid-cols-4 border-b border-gray-300">
                  <div className="p-4">
                    <h4 className="text-sm font-semibold text-black">
                      Functions
                    </h4>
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

                {/* Course Function Rows */}
                {getFunctionsForModule(availablePermissions, "Course").map(
                  (functionName) => (
                    <div
                      key={`Course-${functionName}`}
                      className="grid grid-cols-4 border-b border-gray-300 last:border-b-0"
                    >
                      <div className="p-4">
                        <span className="text-sm text-gray-700">
                          {functionName}
                        </span>
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["Course"]?.[functionName]?.create ??
                            false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "Course",
                              functionName,
                              "create",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["Course"]?.[functionName]?.view ?? false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "Course",
                              functionName,
                              "view",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["Course"]?.[functionName]?.edit ?? false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "Course",
                              functionName,
                              "edit",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Assessments Permissions Section */}
            <div className="w-full">
              <h3 className="text-sm font-semibold text-black mb-4 flex justify-between items-center gap-2">
                <span className="text-gray-500">Assessments</span>
                <div className="flex items-center gap-2">
                  <Checkbox
                    checked={isAllChecked("Assessment")}
                    onCheckedChange={(checked) =>
                      handleAllChecked(checked as boolean, "Assessment")
                    }
                    className="w-4 h-4"
                  />
                  <span className="text-gray-500">All</span>
                </div>
              </h3>
              <div className="bg-white rounded-lg border border-gray-300">
                {/* Header */}
                <div className="grid grid-cols-4 border-b border-gray-300">
                  <div className="p-4">
                    <h4 className="text-sm font-semibold text-black">
                      Functions
                    </h4>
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

                {/* Assessment Function Rows */}
                {getFunctionsForModule(availablePermissions, "Assessment").map(
                  (functionName) => (
                    <div
                      key={`Assessment-${functionName}`}
                      className="grid grid-cols-4 border-b border-gray-300 last:border-b-0"
                    >
                      <div className="p-4">
                        <span className="text-sm text-gray-700">
                          {functionName}
                        </span>
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["Assessment"]?.[functionName]?.create ??
                            false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "Assessment",
                              functionName,
                              "create",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["Assessment"]?.[functionName]?.view ??
                            false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "Assessment",
                              functionName,
                              "view",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                      <div className="p-4 border-l border-gray-300 flex justify-center">
                        <Checkbox
                          checked={
                            permissions["Assessment"]?.[functionName]?.edit ??
                            false
                          }
                          onCheckedChange={(checked) =>
                            updatePermission(
                              "Assessment",
                              functionName,
                              "edit",
                              checked as boolean
                            )
                          }
                          className="w-4 h-4"
                        />
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end mt-6">
              <Button
                onClick={handleSubmit}
                disabled={loading || isCreating}
                className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white px-6 py-2 text-sm font-medium"
              >
                {isCreating ? "Creating..." : "Submit"}
              </Button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
