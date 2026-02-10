import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  mapPermissionsToIds,
  mapPermissionsToBackendFormat,
  mapPermissionsToFrontend,
  initializeEmptyPermissions,
  getUniqueModules,
} from "@/lib/permission-mapper";
import { useRoles, usePermissions, useRoleById, useRolePermissions } from "@/hooks/use-roles";
import { RoleWithPermissions } from "@/types/permission";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminRole } from "@/lib/role-utils";
import { getUserOrganizationIds } from "@/lib/role-utils";

// Must match permission-mapper's dynamic action shape
interface PermissionState {
  [action: string]: boolean;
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
  const queryClient = useQueryClient();
  const [roleName, setRoleName] = useState(initialRoleName);
  const [isClient, setIsClient] = useState(false);
  const [baseRoleIds, setBaseRoleIds] = useState<string[]>([]);
  const [organizationId, setOrganizationId] = useState<string>("");

  const isUuidLike = (value?: string) =>
    !!value && value.includes("-") && value.length >= 36;

  // Get current user to check if superadmin and get organization
  const { user: currentUser } = useAuth();
  const isSuperadmin = currentUser ? isSuperadminRole(currentUser.roles || []) : false;
  const userOrganizationIds = currentUser ? getUserOrganizationIds(currentUser) : [];
  const userOrganizationId = userOrganizationIds.length > 0 ? userOrganizationIds[0] : "";
  const { fetchUser } = useAuth();

  // Hooks for different modes
  const { permissions: availablePermissions, loading: permissionsLoading } = usePermissions();
  const { createRole, isCreating, roles: allRoles, loading: rolesLoading } = useRoles({ system_roles: true });
  const { role, loading: roleLoading, patchRole, isPatching } = useRoleById(roleId || "");
  // Fetch role permissions from the new API endpoint (edit mode only)
  const { permissions: rolePermissionsFromApi, loading: rolePermissionsLoading } = useRolePermissions(mode === "edit" && roleId ? roleId : "");

  // Fetch organizations for superadmin
  const { data: organizations, isLoading: organizationsLoading } = useAllOrganizations(isSuperadmin);

  // Set client-side flag to prevent hydration issues
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Set organization ID for normal admin (not superadmin) in both create and edit mode
  useEffect(() => {
    if (!isSuperadmin && userOrganizationId) {
      // Only set if not already set (e.g., from role data in edit mode)
      if (!organizationId) {
        setOrganizationId(userOrganizationId);
      }
    }
  }, [mode, isSuperadmin, userOrganizationId, organizationId]);

  // Update form when role data is loaded (edit mode)
  // This effect sets baseRoleId from the role API response
  useEffect(() => {
    if (mode === "edit" && role) {
      setRoleName(role.name ?? "");
      // Load base roles and organization if they exist on the role object
      // Support both baseRoleId (backward compatibility) and baseRoleIds (new format)
      if ((role as any).baseRoleIds && Array.isArray((role as any).baseRoleIds)) {
        // New format: array of UUIDs
        setBaseRoleIds((role as any).baseRoleIds);
      } else if ((role as any).baseRoleId) {
        // Backward compatibility: single base role
        // Backend may return baseRoleId as a name (e.g. "learner") in some cases.
        // Store raw value first; we'll normalize to UUID once roles list is available.
        setBaseRoleIds([String((role as any).baseRoleId)]);
      } else {
        setBaseRoleIds([]);
      }

      // Load organization ID if it exists
      if (role.organizationId) {
        setOrganizationId(String(role.organizationId || ""));
      }
    }
  }, [role, mode]);

  // Normalize baseRoleIds to UUIDs in edit mode (if API returned names instead of UUIDs)
  useEffect(() => {
    if (mode !== "edit") return;
    if (!baseRoleIds || baseRoleIds.length === 0) return;
    if (!allRoles || allRoles.length === 0) return;

    const normalizedIds = baseRoleIds.map((id) => {
      if (isUuidLike(id)) return id;

      const raw = id.toLowerCase();
      const match = allRoles.find((r) => {
        const candidate = (r.name || (r as any).persona || "").toLowerCase();
        return candidate === raw;
      });

      return match?.id || id;
    });

    // Only update if something changed
    if (JSON.stringify(normalizedIds) !== JSON.stringify(baseRoleIds)) {
      setBaseRoleIds(normalizedIds);
    }
  }, [mode, baseRoleIds, allRoles]);

  const handleSubmit = useCallback(async (permissions: Permissions, validateForm: () => boolean) => {
    // Validate form before submission
    if (!validateForm()) {
      return;
    }

    if (mode === "create") {
      const permissionIds = mapPermissionsToIds(permissions, availablePermissions);
      const createData: any = {
        name: roleName.trim().toLowerCase(),
        permissionIds,
      };

      // Include base role ids if any were selected
      // Support both new format (baseRoleIds array) and backward compatibility (baseRoleId)
      if (baseRoleIds && baseRoleIds.length > 0) {
        const validIds = baseRoleIds.filter(id => id && id.trim() !== "");
        if (validIds.length > 0) {
          createData.baseRoleIds = validIds;
          // Also include first role as baseRoleId for backward compatibility
          if (validIds.length === 1) {
            createData.baseRoleId = validIds[0];
          }
        }
      }

      // Include organization ID (from dropdown for superadmin, or user's org for normal admin)
      if (organizationId) {
        createData.organizationId = organizationId;
      }

      await createRole(createData);
      await queryClient.invalidateQueries({ queryKey: ["roles"] });
      await queryClient.refetchQueries({ queryKey: ["roles"] });
      await fetchUser();
    } else {
      // For editing, we need to convert the frontend permissions back to the backend format
      // Pass availablePermissions to ensure ALL permissions are included (including "-" ones as false)
      const backendPermissions = mapPermissionsToBackendFormat(permissions, availablePermissions);

      const updateData: any = {
        name: roleName.trim(),
        permissions: backendPermissions,
      };

      // Include base role ids if any were selected
      // Support both new format (baseRoleIds array) and backward compatibility (baseRoleId)
      if (baseRoleIds && baseRoleIds.length > 0) {
        const validIds = baseRoleIds.filter(id => id && isUuidLike(id));
        if (validIds.length > 0) {
          updateData.baseRoleIds = validIds;
          // Also include first role as baseRoleId for backward compatibility
          if (validIds.length === 1) {
            updateData.baseRoleId = validIds[0];
          }
        }
      }

      // Include organization ID (from dropdown for superadmin, or user's org for normal admin)
      if (organizationId) {
        updateData.organizationId = organizationId;
      }

      await patchRole(updateData);
      await queryClient.invalidateQueries({ queryKey: ["roles"] });
      await queryClient.refetchQueries({ queryKey: ["roles"] });
      await fetchUser();
    }

    router.push("/admin/users/roles-permissions");
  }, [mode, roleName, availablePermissions, createRole, patchRole, router, baseRoleIds, organizationId, queryClient, fetchUser]);

  const initializePermissions = useCallback((): Permissions => {
    if (mode === "create" && availablePermissions && availablePermissions.length > 0) {
      return initializeEmptyPermissions(availablePermissions);
    } else if (mode === "edit" && role && role.permissions) {
      return mapPermissionsToFrontend(role.permissions);
    }
    return initialPermissions;
  }, [mode, availablePermissions, role, initialPermissions]);

  // Calculate loading state - wait for all required data to be loaded
  // For create mode: need permissions, roles (for base roles), and organizations (if superadmin)
  // For edit mode: need role, rolePermissions, permissions, roles (for base roles), and organizations (if superadmin)
  // Also need to ensure that if baseRoleIds exist, we have the corresponding base roles loaded
  const baseRolesReady = useMemo(() => {
    if (!baseRoleIds || baseRoleIds.length === 0) {
      return true; // No base roles needed, so ready
    }
    // If baseRoleIds exist, ensure we have the corresponding roles loaded
    return allRoles && allRoles.length > 0 &&
      baseRoleIds.every(id => allRoles.some(r => r.id === id));
  }, [baseRoleIds, allRoles]);

  const loading = mode === "create"
    ? (permissionsLoading || rolesLoading || (isSuperadmin && organizationsLoading) ||
      !availablePermissions || availablePermissions.length === 0 ||
      !allRoles || allRoles.length === 0 || !baseRolesReady ||
      (isSuperadmin && (!organizations || organizations.length === 0)))
    : (roleLoading || rolePermissionsLoading || permissionsLoading || rolesLoading ||
      (isSuperadmin && organizationsLoading) ||
      !role || !rolePermissionsFromApi || rolePermissionsFromApi.length === 0 ||
      !availablePermissions || availablePermissions.length === 0 ||
      !allRoles || allRoles.length === 0 || !baseRolesReady ||
      (isSuperadmin && (!organizations || organizations.length === 0)));
  const isSubmitting = mode === "create" ? isCreating : isPatching;
  const submitText = mode === "create" ? (isCreating ? "Creating..." : "Submit") : (isPatching ? "Updating..." : "Update");
  const headerText = mode === "create" ? "Role & Permissions" : "Edit Role & Permissions";

  // Get selected base roles for permission population (works in both create and edit mode)
  const selectedBaseRoles = useMemo(() => {
    if (!baseRoleIds || baseRoleIds.length === 0) return [];
    return allRoles.filter(role => role.id && baseRoleIds.includes(role.id));
  }, [baseRoleIds, allRoles]);

  // For backward compatibility, also provide the first selected role
  const selectedBaseRole = useMemo(() => {
    return selectedBaseRoles.length > 0 ? selectedBaseRoles[0] : null;
  }, [selectedBaseRoles]);

  // Get modules to render (both create and edit mode use available permissions to show all modules)
  const modulesToRender = useMemo(() => {
    return getUniqueModules(availablePermissions);
  }, [availablePermissions]);

  const getFunctionsForModule = useCallback((module: string): string[] => {
    // Always use availablePermissions to get all functions for a module (both create and edit mode)
    return availablePermissions.filter(p => p.module === module).map(p => p.function);
  }, [availablePermissions]);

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
    rolePermissionsFromApi,
    baseRoleIds,
    setBaseRoleIds,
    selectedBaseRole,
    selectedBaseRoles,
    allRoles,
    organizationId,
    setOrganizationId,
    isSuperadmin,
    organizations: organizations || [],
  };
} 