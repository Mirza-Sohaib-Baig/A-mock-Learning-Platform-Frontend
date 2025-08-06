import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  mapPermissionsToIds,
  mapPermissionsToBackendFormat,
  mapPermissionsToFrontend,
  initializeEmptyPermissions,
  getUniqueModules,
} from "@/lib/permission-mapper";
import { useRoles, usePermissions, useRoleById } from "@/hooks/use-roles";
import { RoleWithPermissions } from "@/types/permission";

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

interface UseRoleFormStateProps {
  mode: "create" | "edit";
  roleId?: string;
  initialRoleName?: string;
  initialPermissions?: Permissions;
}

export function useRoleFormState({
  mode,
  roleId,
  initialRoleName = "",
  initialPermissions = {},
}: UseRoleFormStateProps) {
  const router = useRouter();
  const [roleName, setRoleName] = useState(initialRoleName);
  const [isClient, setIsClient] = useState(false);

  // Hooks for different modes
  const { permissions: availablePermissions, loading: permissionsLoading } = usePermissions();
  const { createRole, isCreating } = useRoles();
  const { role, loading: roleLoading, patchRole, isPatching } = useRoleById(roleId || "");

  // Set client-side flag to prevent hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Update form when role data is loaded (edit mode)
  useEffect(() => {
    if (mode === "edit" && role && role.permissions) {
      setRoleName(role.name);
    }
  }, [role, mode]);

  const handleSubmit = useCallback(async (permissions: Permissions, validateForm: () => boolean) => {
    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    if (mode === "create") {
      const permissionIds = mapPermissionsToIds(permissions, availablePermissions);
      createRole({
        name: roleName.trim().toLowerCase(),
        permissionIds,
      });
    } else {
      // For editing, we need to convert the frontend permissions back to the backend format
      const backendPermissions = mapPermissionsToBackendFormat(permissions);
      patchRole({
        name: roleName.trim(),
        permissions: backendPermissions,
      });
    }

    router.push("/admin/users/roles-permissions");
  }, [mode, roleName, availablePermissions, createRole, patchRole, router]);

  const initializePermissions = useCallback((): Permissions => {
    if (mode === "create" && availablePermissions && availablePermissions.length > 0) {
      return initializeEmptyPermissions(availablePermissions);
    } else if (mode === "edit" && role && role.permissions) {
      return mapPermissionsToFrontend(role.permissions);
    }
    return initialPermissions;
  }, [mode, availablePermissions, role, initialPermissions]);

  const loading = mode === "create" ? permissionsLoading : roleLoading;
  const isSubmitting = mode === "create" ? isCreating : isPatching;
  const submitText = mode === "create" ? (isCreating ? "Creating..." : "Submit") : (isPatching ? "Updating..." : "Update");
  const headerText = mode === "create" ? "Role & Permissions" : "Edit Role & Permissions";

  // Get modules to render (create mode uses available permissions, edit mode uses role permissions)
  const modulesToRender = useMemo(() => {
    if (mode === "create") {
      return getUniqueModules(availablePermissions);
    } else {
      return role?.permissions ? Object.keys(role.permissions) : [];
    }
  }, [mode, availablePermissions, role]);

  const getFunctionsForModule = useCallback((module: string): string[] => {
    if (mode === "create") {
      return availablePermissions.filter(p => p.module === module).map(p => p.function);
    } else {
      return role?.permissions?.[module] ? Object.keys(role.permissions[module]) : [];
    }
  }, [mode, availablePermissions, role]);

  return {
    roleName,
    setRoleName,
    isClient,
    loading,
    isSubmitting,
    submitText,
    headerText,
    modulesToRender,
    getFunctionsForModule,
    handleSubmit,
    initializePermissions,
    role,
    availablePermissions,
  };
} 