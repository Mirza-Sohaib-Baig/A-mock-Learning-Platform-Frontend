"use client";

import { useState, useEffect } from "react";
import { use } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Header } from "../../../_components/header";
import { useRouter } from "next/navigation";
import { mapPermissionsToFrontend, mapPermissionsToBackendFormat } from "@/lib/permission-mapper";
import { useRoleById } from "@/hooks/use-roles";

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

export default function EditRole({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [roleName, setRoleName] = useState("");
  const [permissions, setPermissions] = useState<Permissions>({});
  const [isClient, setIsClient] = useState(false);

  const { role, loading: roleLoading, patchRole, isPatching } = useRoleById(id);

  // Set client-side flag to prevent hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Update form when role data is loaded
  useEffect(() => {
    if (role && role.permissions) {
      setRoleName(role.name);
      const frontendPermissions = mapPermissionsToFrontend(role.permissions);
      setPermissions(frontendPermissions);
    }
  }, [role]);

  const updatePermission = (
    module: string,
    functionName: string,
    action: keyof PermissionState,
    value: boolean
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [module]: {
        ...prev[module],
        [functionName]: {
          ...prev[module]?.[functionName],
          [action]: value,
        },
      },
    }));
  };

  const handleSubmit = async () => {
    if (!roleName.trim()) {
      return;
    }

    // For editing, we need to convert the frontend permissions back to the backend format
    const backendPermissions = mapPermissionsToBackendFormat(permissions);
    
    // Use PATCH for partial update
    patchRole({
      name: roleName.trim(),
      permissions: backendPermissions,
    });

    router.push("/users/roles-permissions");
  };

  const loading = roleLoading;

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">
            Edit Role & Permissions
          </h5>
        </div>
      </Header>

      <div className="flex flex-col gap-5 p-6 bg-gray-50 min-h-screen">
        {!isClient ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading...</div>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading role data...</div>
          </div>
        ) : role ? (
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
            {role?.permissions?.User && (
              <div className="w-full">
                <h3 className="text-sm font-semibold text-black mb-4">User</h3>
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

                  {/* User Function Rows */}
                  {Object.keys(role.permissions.User).map((functionName) => (
                  <div key={`User-${functionName}`} className="grid grid-cols-4 border-b border-gray-300 last:border-b-0">
                    <div className="p-4">
                      <span className="text-sm text-gray-700">{functionName}</span>
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["User"]?.[functionName]?.create ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("User", functionName, "create", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["User"]?.[functionName]?.view ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("User", functionName, "view", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["User"]?.[functionName]?.edit ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("User", functionName, "edit", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Course Permissions Section */}
            {role?.permissions?.Course && (
              <div className="w-full">
                <h3 className="text-sm font-semibold text-black mb-4">Course</h3>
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

                  {/* Course Function Rows */}
                  {Object.keys(role.permissions.Course).map((functionName) => (
                  <div key={`Course-${functionName}`} className="grid grid-cols-4 border-b border-gray-300 last:border-b-0">
                    <div className="p-4">
                      <span className="text-sm text-gray-700">{functionName}</span>
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["Course"]?.[functionName]?.create ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("Course", functionName, "create", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["Course"]?.[functionName]?.view ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("Course", functionName, "view", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["Course"]?.[functionName]?.edit ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("Course", functionName, "edit", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Assessments Permissions Section */}
            {role?.permissions?.Assessment && (
              <div className="w-full">
                <h3 className="text-sm font-semibold text-black mb-4">Assessments</h3>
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

                  {/* Assessment Function Rows */}
                  {Object.keys(role.permissions.Assessment).map((functionName) => (
                  <div key={`Assessment-${functionName}`} className="grid grid-cols-4 border-b border-gray-300 last:border-b-0">
                    <div className="p-4">
                      <span className="text-sm text-gray-700">{functionName}</span>
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["Assessment"]?.[functionName]?.create ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("Assessment", functionName, "create", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["Assessment"]?.[functionName]?.view ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("Assessment", functionName, "view", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                    <div className="p-4 border-l border-gray-300 flex justify-center">
                      <Checkbox
                        checked={permissions["Assessment"]?.[functionName]?.edit ?? false}
                        onCheckedChange={(checked) =>
                          updatePermission("Assessment", functionName, "edit", checked as boolean)
                        }
                        className="w-4 h-4"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end mt-6">
              <Button
                onClick={handleSubmit}
                disabled={loading || isPatching}
                className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white px-6 py-2 text-sm font-medium"
              >
                {isPatching ? "Updating..." : "Update"}
              </Button>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Role not found</div>
          </div>
        )}
      </div>
    </>
  );
} 