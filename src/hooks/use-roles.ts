import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { toast } from "sonner";
import { RolesApiService } from "@/services/roles-api";
import { RoleWithPermissions, Permission, CreateRoleRequest, UpdateRoleRequest, ApiPermission } from "@/types/permission";

interface UseRolesOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  name?: string; // For filtering by exact role name
  system_roles?: boolean; // For filtering system roles
}

export function useRoles(options: UseRolesOptions = {}) {
  const queryClient = useQueryClient();

  const {
    data: rolesResponse,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["roles", options],
    queryFn: () => RolesApiService.getRoles(options),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnMount: "always", // Always refetch when component mounts (important for client-side navigation)
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  // Handle query errors
  useEffect(() => {
    if (error) {
      console.error("Failed to fetch roles:", error);
      console.error("Error response:", (error as any)?.response);
      const errorResponse = (error as any)?.response;
      let errorMessage = "Failed to fetch roles. Please try again.";
      
      if (errorResponse?.data) {
        const errorData = errorResponse.data;
        console.log("Error data structure:", errorData);
        
        // Check message first
        errorMessage = errorData?.message;
        
        // If message is empty or just "error", use status code
        if (!errorMessage || errorMessage === "" || errorMessage === "error") {
          const statusCode = errorResponse?.status || errorData?.code || 500;
          const statusText = errorResponse?.statusText || "Request failed";
          
          // For 409, show a more specific message
          if (statusCode === 409) {
            errorMessage = "Conflict: This operation cannot be completed. Please try again.";
          } else {
            errorMessage = `Error ${statusCode}: ${statusText}`;
          }
        }
      } else if (errorResponse?.status) {
        // Fallback to status code if no data
        const statusCode = errorResponse.status;
        const statusText = errorResponse.statusText || "Request failed";
        
        if (statusCode === 409) {
          errorMessage = "Conflict: This operation cannot be completed. Please try again.";
        } else {
          errorMessage = `Error ${statusCode}: ${statusText}`;
        }
      }
      
      toast.error(errorMessage);
    }
  }, [error]);

  // Extract roles array and total from the response
  const rolesData = Array.isArray(rolesResponse) ? rolesResponse : [];

  const createRoleMutation = useMutation({
    mutationFn: (data: CreateRoleRequest) => RolesApiService.createRole(data),
    onSuccess: () => {
      toast.success("Role created successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error: any) => {
      console.error("Failed to create role:", error);
      const errorMessage = error?.response?.data?.message || "Failed to create role. Please try again.";
      toast.error(errorMessage);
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
    onError: (error: any) => {
      console.error("Failed to update role:", error);
      const errorMessage = error?.response?.data?.message || "Failed to update role. Please try again.";
      toast.error(errorMessage);
    },
  });

  const updateRoleStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: boolean }) =>
      RolesApiService.updateRoleStatus(id, status),
    onSuccess: () => {
      toast.success("Role status updated successfully");
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error: any) => {
      console.error("Failed to update role status:", error);
      const errorMessage = error?.response?.data?.message || "Failed to update role status. Please try again.";
      toast.error(errorMessage);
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

  const exportRolesCsvMutation = useMutation({
    mutationFn: (data: { exportAll?: string } | { roleIds: string[] }) => RolesApiService.exportRolesCsv(data),
    onSuccess: (blob) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `roles-export-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast.success("Roles exported successfully");
    },
    onError: (error: any) => {
      console.error("Failed to export roles:", error);
      console.error("Error response:", error?.response);
      console.error("Error data:", error?.response?.data);
      
      let errorMessage = "Failed to export roles. Please try again.";
      
      // Handle blob error responses - parse asynchronously
      if (error?.response?.data instanceof Blob) {
        error.response.data.text().then((text: string) => {
          try {
            const parsedError = JSON.parse(text);
            console.log("Parsed blob error:", parsedError);
            const msg = parsedError?.message || parsedError?.status;
            if (msg && msg !== "" && msg !== "error") {
              toast.error(msg);
            } else {
              const statusCode = error.response?.status || parsedError?.code || 500;
              toast.error(`Error ${statusCode}: Request failed`);
            }
          } catch (e) {
            console.error("Failed to parse blob error:", e);
            toast.error(`Error ${error.response?.status || 500}: Request failed`);
          }
        }).catch(() => {
          toast.error(`Error ${error.response?.status || 500}: Request failed`);
        });
        return;
      }
      
      // Handle regular JSON error responses
      if (error?.response?.data) {
        const errorData = error.response.data;
        console.log("Error data structure:", errorData);
        
        // Check message first, then status, then code
        errorMessage = errorData?.message;
        
        // If message is empty or just "error", use status code
        if (!errorMessage || errorMessage === "" || errorMessage === "error") {
          const statusCode = error.response?.status || errorData?.code || 500;
          const statusText = error.response?.statusText || "Request failed";
          
          // For 409, show a more specific message
          if (statusCode === 409) {
            errorMessage = "Conflict: This operation cannot be completed. Please try again.";
          } else {
            errorMessage = `Error ${statusCode}: ${statusText}`;
          }
        }
      } else if (error?.response?.status) {
        // Fallback to status code if no data
        const statusCode = error.response.status;
        const statusText = error.response.statusText || "Request failed";
        
        if (statusCode === 409) {
          errorMessage = "Conflict: This operation cannot be completed. Please try again.";
        } else {
          errorMessage = `Error ${statusCode}: ${statusText}`;
        }
      }
      
      toast.error(errorMessage);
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
    updateRoleStatus: updateRoleStatusMutation.mutate,
    deleteRole: deleteRoleMutation.mutate,
    exportRolesCsv: exportRolesCsvMutation.mutate,
    isCreating: createRoleMutation.isPending,
    isUpdating: updateRoleMutation.isPending,
    isPatching: patchRoleMutation.isPending,
    isUpdatingStatus: updateRoleStatusMutation.isPending,
    isDeleting: deleteRoleMutation.isPending,
    isExportingCsv: exportRolesCsvMutation.isPending,
    refetch,
  };
}

export function useRoleById(id: string) {
  const queryClient = useQueryClient();

  const {
    data: role,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["role", id],
    queryFn: () => RolesApiService.getRoleById(id),
    enabled: !!id,
    staleTime: 0, // Always consider data stale to force refetch
    refetchOnMount: "always", // Always refetch when component mounts (important for client-side navigation)
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  // Invalidate query cache when id changes to ensure fresh data on navigation
  useEffect(() => {
    if (id) {
      queryClient.invalidateQueries({ queryKey: ["role", id] });
    }
  }, [id, queryClient]);

  const updateRoleMutation = useMutation({
    mutationFn: (data: CreateRoleRequest) => RolesApiService.updateRole(id, data),
    onSuccess: () => {
      toast.success("Role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["role", id] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error: any) => {
      console.error("Failed to update role:", error);
      const errorMessage = error?.response?.data?.message || "Failed to update role. Please try again.";
      toast.error(errorMessage);
    },
  });

  const patchRoleMutation = useMutation({
    mutationFn: (data: UpdateRoleRequest) => RolesApiService.patchRole(id, data),
    onSuccess: () => {
      toast.success("Role updated successfully");
      queryClient.invalidateQueries({ queryKey: ["role", id] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
      queryClient.invalidateQueries({ queryKey: ["role-permissions", id] });
    },
    onError: (error: any) => {
      console.error("Failed to update role:", error);
      const errorMessage = error?.response?.data?.message || "Failed to update role. Please try again.";
      toast.error(errorMessage);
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

export function useRolePermissions(roleId: string) {
  const queryClient = useQueryClient();

  const {
    data: permissionsData,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["role-permissions", roleId],
    queryFn: () => RolesApiService.getRolePermissions(roleId),
    enabled: !!roleId,
    staleTime: 0, // Always consider data stale to force refetch
    refetchOnMount: "always", // Always refetch when component mounts (important for client-side navigation)
    refetchOnWindowFocus: false, // Don't refetch on window focus
  });

  // Invalidate query cache when roleId changes to ensure fresh data on navigation
  useEffect(() => {
    if (roleId) {
      queryClient.invalidateQueries({ queryKey: ["role-permissions", roleId] });
    }
  }, [roleId, queryClient]);

  return {
    permissions: permissionsData || [],
    loading,
    error,
    refetch,
  };
} 