import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { RolesApiService } from "@/services/roles-api";
import { RoleWithPermissions, Permission, CreateRoleRequest, UpdateRoleRequest, ApiPermission } from "@/types/permission";

interface UseRolesOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}

export function useRoles(options: UseRolesOptions = {}) {
  const queryClient = useQueryClient();

  const {
    data: rolesData,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["roles", options],
    queryFn: () => RolesApiService.getRoles(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const createRoleMutation = useMutation({
    mutationFn: (data: CreateRoleRequest) => RolesApiService.createRole(data),
    onSuccess: () => {
      toast.success("Role created successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error) => {
      console.error("Failed to create role:", error);
      toast.error("Failed to create role. Please try again.");
    },
  });

  const updateRoleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: CreateRoleRequest }) =>
      RolesApiService.updateRole(id, data),
    onSuccess: () => {
      toast.success("Role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error) => {
      console.error("Failed to update role:", error);
      toast.error("Failed to update role. Please try again.");
    },
  });

  const patchRoleMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRoleRequest }) =>
      RolesApiService.patchRole(id, data),
    onSuccess: () => {
      toast.success("Role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error) => {
      console.error("Failed to update role:", error);
      toast.error("Failed to update role. Please try again.");
    },
  });

  const deleteRoleMutation = useMutation({
    mutationFn: (id: string) => RolesApiService.deleteRole(id),
    onSuccess: () => {
      toast.success("Role deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error) => {
      console.error("Failed to delete role:", error);
      toast.error("Failed to delete role. Please try again.");
    },
  });

  return {
    roles: rolesData || [],
    loading,
    total: rolesData?.length || 0,
    totalPages: 1, // Since the API doesn't return pagination info, we'll assume single page
    error,
    createRole: createRoleMutation.mutate,
    updateRole: updateRoleMutation.mutate,
    patchRole: patchRoleMutation.mutate,
    deleteRole: deleteRoleMutation.mutate,
    isCreating: createRoleMutation.isPending,
    isUpdating: updateRoleMutation.isPending,
    isPatching: patchRoleMutation.isPending,
    isDeleting: deleteRoleMutation.isPending,
    refetch,
  };
}

export function useRoleById(id: string) {
  const queryClient = useQueryClient();

  const {
    data: role,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["role", id],
    queryFn: () => RolesApiService.getRoleById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const updateRoleMutation = useMutation({
    mutationFn: (data: CreateRoleRequest) => RolesApiService.updateRole(id, data),
    onSuccess: () => {
      toast.success("Role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["role", id] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error) => {
      console.error("Failed to update role:", error);
      toast.error("Failed to update role. Please try again.");
    },
  });

  const patchRoleMutation = useMutation({
    mutationFn: (data: UpdateRoleRequest) => RolesApiService.patchRole(id, data),
    onSuccess: () => {
      toast.success("Role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["role", id] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error) => {
      console.error("Failed to update role:", error);
      toast.error("Failed to update role. Please try again.");
    },
  });

  return {
    role,
    loading,
    error,
    updateRole: updateRoleMutation.mutate,
    patchRole: patchRoleMutation.mutate,
    isUpdating: updateRoleMutation.isPending,
    isPatching: patchRoleMutation.isPending,
  };
}

export function usePermissions() {
  const {
    data: permissionsData,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["permissions"],
    queryFn: () => RolesApiService.getPermissions(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  return {
    permissions: permissionsData || [],
    loading,
    error,
    refetch,
  };
} 