import { CreateUserRequest, UpdateUserRequest, UsersApiService } from "@/services/users-api";
import { Instructor } from "@/types/user";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface UseUsersOptions {
  page?: number;
  limit?: number;
  search?: string;
  role?: string;
  department?: string;
  name?: string;
  joinDateFrom?: string;
  joinDateTo?: string;
  organizationId?: string;
  phoneNumber?: string;
  employmentStatus?: string;
  status?: string;
}

export function useUsers(options: UseUsersOptions = {}) {
  const queryClient = useQueryClient();

  // Normalize options to always include pagination with defaults
  // This ensures we always make a paginated request and prevents duplicate queries
  const normalizedOptions = {
    page: options.page ?? 1,
    limit: options.limit ?? 10,
    ...(options.search && { search: options.search }),
    ...(options.role && { role: options.role }),
    ...(options.department && { department: options.department }),
    ...(options.name && { name: options.name }),
    ...(options.joinDateFrom && { joinDateFrom: options.joinDateFrom }),
    ...(options.joinDateTo && { joinDateTo: options.joinDateTo }),
    ...(options.organizationId && { organizationId: options.organizationId }),
    ...(options.phoneNumber && { phoneNumber: options.phoneNumber }),
    ...(options.employmentStatus && { employmentStatus: options.employmentStatus }),
    ...(options.status && options.status !== "all" && { status: options.status }),
  };

  // Create a stable query key that only includes defined values
  const queryKey = [
    "users",
    normalizedOptions.page,
    normalizedOptions.limit,
    normalizedOptions.search || null,
    normalizedOptions.role || null,
    normalizedOptions.department || null,
    normalizedOptions.name || null,
    normalizedOptions.joinDateFrom || null,
    normalizedOptions.joinDateTo || null,
    normalizedOptions.organizationId || null,
    normalizedOptions.phoneNumber || null,
    normalizedOptions.employmentStatus || null,
    normalizedOptions.status || null,
  ];

  const {
    data: usersData,
    isLoading: loading,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: () => UsersApiService.getUsers(normalizedOptions),
    staleTime: 0, // Disable caching to ensure fresh data
  });





  const createUserMutation = useMutation({
    mutationFn: (data: CreateUserRequest) => UsersApiService.createUser(data),
    onSuccess: () => {
      toast.success("User created successfully");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: any) => {
      console.error("Failed to create user:", error);
      // Try to extract error message from various possible API response formats
      const errorMessage = 
        error?.response?.data?.message || 
        (Array.isArray(error?.response?.data?.errors) && error.response.data.errors.length > 0 
          ? error.response.data.errors[0] 
          : null) ||
        error?.message || 
        "Failed to create user. Please try again.";
      toast.error(errorMessage);
    },
  });

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateUserRequest }) =>
      UsersApiService.updateUser(id, data),
    onSuccess: () => {
      toast.success("User updated successfully");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      console.error("Failed to update user:", error);
      toast.error("Failed to update user. Please try again.");
    },
  });

  const updateUserStatusMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "active" | "inactive" }) => {
      // Convert status to API format (active/inactive -> 1/0)
      const apiStatus = status === "active" ? 1 : 0;
      return UsersApiService.updateUserStatus(id, { status: apiStatus });
    },
    onSuccess: (_, { status }) => {
      const statusText = status === "active" ? "activated" : "deactivated";
      toast.success(`User ${statusText} successfully`);
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      console.error("Failed to update user status:", error);
      toast.error("Failed to update user status. Please try again.");
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id: string) => UsersApiService.deleteUser(id),
    onSuccess: () => {
      toast.success("User deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      console.error("Failed to delete user:", error);
      toast.error("Failed to delete user. Please try again.");
    },
  });

  const resetPasswordMutation = useMutation({
    mutationFn: (id: string) => UsersApiService.resetPassword(id),
    onSuccess: () => {
      toast.success("Password reset successfully");
    },
    onError: (error) => {
      console.error("Failed to reset password:", error);
      toast.error("Failed to reset password. Please try again.");
    },
  });

  const exportUsersCsvMutation = useMutation({
    mutationFn: (data: { userIds?: string[]; all?: string }) => UsersApiService.exportUsersCsv(data),
    onSuccess: (blob) => {
      // Create download link and trigger download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast.success("CSV export completed successfully");
    },
    onError: (error) => {
      console.error("Failed to export CSV:", error);
      toast.error("Failed to export CSV. Please try again.");
    },
  });

  // Debug logging for return values
  const returnData = {
    users: usersData?.items || [],
    total: usersData?.total || 0,
    totalPages: usersData?.totalPages || 1,
    loading,
    error,
    createUser: createUserMutation.mutateAsync, // Return promise instead of void
    updateUser: updateUserMutation.mutateAsync, // Return promise for edit mode
    updateUserStatus: updateUserStatusMutation.mutate,
    deleteUser: deleteUserMutation.mutate,
    resetPassword: resetPasswordMutation.mutate,
    exportUsersCsv: exportUsersCsvMutation.mutate,
    isCreating: createUserMutation.isPending,
    isUpdating: updateUserMutation.isPending,
    isUpdatingStatus: updateUserStatusMutation.isPending,
    isDeleting: deleteUserMutation.isPending,
    isResettingPassword: resetPasswordMutation.isPending,
    isExportingCsv: exportUsersCsvMutation.isPending,
    refetch,
  };



  return returnData;
}

export function useUserById(id: string, options?: { enabled?: boolean }) {
  const {
    data: user,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["user", id],
    queryFn: () => UsersApiService.getUserById(id),
    enabled: options?.enabled !== undefined ? options.enabled : !!id,
    staleTime: 0,
  });
  return { user, loading, error };
}

export function useInstructors(enabled: boolean = true, organizationId?: string) {
  const {
    data: usersData,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["instructors", organizationId],
    queryFn: () => UsersApiService.getUsersByRole("Instructor", organizationId),
    staleTime: 5 * 60 * 1000,
    enabled: enabled, // Only fetch when enabled is true
  });

  return { instructors: (usersData?.items as Instructor[]) || [], loading, error };
}

export function useStudents(enabled: boolean = true) {
  const {
    data: usersData,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["students"],
    queryFn: () => UsersApiService.getUsersByRole("Student"),
    staleTime: 5 * 60 * 1000,
    enabled: enabled, // Only fetch when enabled is true
  });

  return { students: (usersData?.items as Instructor[]) || [], loading, error };
}

export function useCoaches(enabled: boolean = true) {
  const {
    data: usersData,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["coaches"],
    queryFn: () => UsersApiService.getUsersByRole("Coach"),
    staleTime: 5 * 60 * 1000,
    enabled: enabled, // Only fetch when enabled is true
  });

  return { coaches: (usersData?.items as Instructor[]) || [], loading, error };
}

export function useQuickStats() {
  return useQuery({
    queryKey: ['quick-stats'],
    queryFn: () => UsersApiService.getQuickStats(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
} 