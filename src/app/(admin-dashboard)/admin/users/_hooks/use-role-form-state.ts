import { useState, useEffect, useMemo, useCallback } from "react";
import { useRouter } from "next/navigation";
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
  const [roleName, setRoleName] = useState(initialRoleName);
  const [isClient, setIsClient] = useState(false);
  const [baseRoleId, setBaseRoleId] = useState<string>("");
  const [organizationId, setOrganizationId] = useState<string>("");

  const isUuidLike = (value?: string) =>
    !!value && value.includes("-") && value.length >= 36;

  // Get current user to check if superadmin and get organization
  const { user: currentUser } = useAuth();
  const isSuperadmin = currentUser ? isSuperadminRole(currentUser.roles || []) : false;
  const userOrganizationIds = currentUser ? getUserOrganizationIds(currentUser) : [];
  const userOrganizationId = userOrganizationIds.length > 0 ? userOrganizationIds[0] : "";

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
      
      // Load base role ID if it exists on the role object
      if (role.baseRoleId) {
        const roleBaseRoleId = String(role.baseRoleId);
        // If it's already a UUID, set it directly
        if (isUuidLike(roleBaseRoleId)) {
          setBaseRoleId(roleBaseRoleId);
        } else {
          // If it's a name, we'll normalize it in the next effect once allRoles is loaded
          setBaseRoleId(roleBaseRoleId);
        }
      }
      
      // Load organization ID if it exists
      if (role.organizationId) {
        setOrganizationId(String(role.organizationId || ""));
      }
    }
  }, [role, mode]);

  // Normalize baseRoleId to UUID in edit mode (if API returned a name instead of UUID)
  // This effect runs after both role and allRoles are loaded
  useEffect(() => {
    if (mode !== "edit") return;
    if (!baseRoleId) return;
    // If it's already a UUID, no need to normalize
    if (isUuidLike(baseRoleId)) return;
    // Wait for allRoles to be loaded
    if (!allRoles || allRoles.length === 0) return;

    // Try to find a matching role by name or persona
    const raw = baseRoleId.toLowerCase();
    const match = allRoles.find((r) => {
      const candidate = (r.name || (r as any).persona || "").toLowerCase();
      return candidate === raw;
    });

    if (match?.id) {
      setBaseRoleId(match.id);
    }
  }, [mode, baseRoleId, allRoles]);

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
      
      // Include base role id if one was selected
      // Pass the UUID value to the backend
      if (baseRoleId && baseRoleId.trim() !== "") {
        createData.baseRoleId = baseRoleId.trim();
      }
      
      // Include organization ID (from dropdown for superadmin, or user's org for normal admin)
      if (organizationId) {
        createData.organizationId = organizationId;
      }
      
      createRole(createData);
    } else {
      // For editing, we need to convert the frontend permissions back to the backend format
      // Pass availablePermissions to ensure ALL permissions are included (including "-" ones as false)
      const backendPermissions = mapPermissionsToBackendFormat(permissions, availablePermissions);
      
      const updateData: any = {
        name: roleName.trim(),
        permissions: backendPermissions,
      };
      
      // Include base role id if one was selected
      // Ensure we send UUID, not a role name (e.g. "learner")
      if (baseRoleId && isUuidLike(baseRoleId)) {
        updateData.baseRoleId = baseRoleId;
      }
      
      // Include organization ID (from dropdown for superadmin, or user's org for normal admin)
      if (organizationId) {
        updateData.organizationId = organizationId;
      }
      
      patchRole(updateData);
    }

    router.push("/admin/users/roles-permissions");
  }, [mode, roleName, availablePermissions, createRole, patchRole, router, baseRoleId, organizationId]);

  const initializePermissions = useCallback((): Permissions => {
    if (mode === "create" && availablePermissions && availablePermissions.length > 0) {
      return initializeEmptyPermissions(availablePermissions);
    } else if (mode === "edit" && role && role.permissions) {
      return mapPermissionsToFrontend(role.permissions);
    }
    return initialPermissions;
  }, [mode, availablePermissions, role, initialPermissions]);

  const loading = mode === "create" 
    ? (permissionsLoading || rolesLoading || (isSuperadmin && organizationsLoading)) 
    : (roleLoading || rolePermissionsLoading);
  const isSubmitting = mode === "create" ? isCreating : isPatching;
  const submitText = mode === "create" ? (isCreating ? "Creating..." : "Submit") : (isPatching ? "Updating..." : "Update");
  const headerText = mode === "create" ? "Role & Permissions" : "Edit Role & Permissions";

  // Get selected base role for permission population (works in both create and edit mode)
  const selectedBaseRole = useMemo(() => {
    if (!baseRoleId) return null;
    return allRoles.find(role => role.id === baseRoleId) || null;
  }, [baseRoleId, allRoles]);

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
    baseRoleId,
    setBaseRoleId,
    selectedBaseRole,
    allRoles,
    organizationId,
    setOrganizationId,
    isSuperadmin,
    organizations: organizations || [],
  };
} 