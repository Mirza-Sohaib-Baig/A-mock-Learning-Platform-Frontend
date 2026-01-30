import { httpClient } from "@/config/http-client";
import { QuickStats } from "@/types/auth";
import { InstructorsResponse, User } from "@/types/user";
import { RolesApiService } from "./roles-api";

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber?: string;
  password: string;
  department: string;
  joinDate: string;
  roleIds: string[];  // Array of role UUIDs
  organizationId?: string;  // For super admin to associate user with organization
}

export interface UpdateUserRequest {
  firstName?: string;
  lastName?: string;
  email?: string;
  phoneNumber?: string;
  department?: string;
  joinDate?: string;
  roleIds?: string[];  // Array of role UUIDs (preferred)
  roleId?: string;  // Single role for backward compatibility
  status?: string;
  organizationId?: string;  // For super admin to associate user with organization
}

export interface UpdateUserStatusRequest {
  status: "active" | "inactive" | 1 | 0;
}

export interface CreateUserResponse {
  id: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email: string;
  phoneNumber: string;
  department: string;
  joinDate: string;
  roleId: string;
  roleName?: string; // Include role name in response
  assignedTier: string;
  createdAt: string;
  updatedAt: string;
}

export interface GetUsersResponse {
  items: User[];
  total: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

// API Response wrapper
export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

export class UsersApiService {
  // Create a new user
  static async createUser(data: CreateUserRequest): Promise<CreateUserResponse> {
    const response = await httpClient.post<ApiResponse<CreateUserResponse>>("/users/admin", data);
    return response.data.data;
  }

  // Update a user
  static async updateUser(id: string, data: UpdateUserRequest): Promise<CreateUserResponse> {
    const response = await httpClient.put<ApiResponse<CreateUserResponse>>(`/users/${id}`, data);
    return response.data.data;
  }

  // Update user status (active/inactive)
  static async updateUserStatus(id: string, data: UpdateUserStatusRequest): Promise<void> {
    await httpClient.patch<ApiResponse<void>>(`/users/${id}/status`, data);
  }

  // Helper function to get role name by roleId
  private static async getRoleNameById(roleId: string): Promise<string | undefined> {
    try {
      const role = await RolesApiService.getRoleById(roleId);
      return role.name;
    } catch (error) {
      console.error("Failed to fetch role name for roleId:", roleId, error);
      return undefined;
    }
  }

  // Get all users with pagination and filters
  static async getUsers(params: {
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
  } = {}): Promise<GetUsersResponse> {
    const response = await httpClient.get("/users", {
      params,
    });

    // Extract the actual data from the wrapped API response and map to ensure proper role information
    const usersData = response.data.data;

    // Calculate missing pagination fields if they don't exist
    if (usersData.items) {
      // Calculate totalPages if not provided
      if (!usersData.totalPages && usersData.total && params.limit) {
        usersData.totalPages = Math.ceil(usersData.total / params.limit);
      }

      // Set current page if not provided
      if (!usersData.page && params.page) {
        usersData.page = params.page;
      }
      // Process users to ensure role names are available
      const processedUsers = await Promise.all(
        usersData.items.map(async (user: any) => {
          // Ensure proper role information - prioritize roles array from API response
          let roleName: string | undefined;

          // If roles array is available in the API response, use it and ignore roleId completely
          if (user.roles && user.roles.length > 0) {
            roleName = user.roles[0].name;
          }
          // If no roles array, check if roleName is available
          else if (user.roleName) {
            roleName = user.roleName;
          }
          // If no roleName and no roles array, but roleId is available, fetch the role name
          else if (user.roleId) {
            roleName = await this.getRoleNameById(user.roleId);
          }

          // Combine firstName and lastName into fullName if not already present
          const fullName = user.fullName ||
            user.name ||
            `${user.firstName || ""} ${user.lastName || ""}`.trim() || "";

          // Convert status to proper format (1/0 -> Active/Inactive)
          let status: "Active" | "Inactive" = "Active";
          if (user.status !== undefined) {
            if (typeof user.status === "number") {
              status = user.status === 1 ? "Active" : "Inactive";
            } else if (typeof user.status === "string") {
              status = user.status as "Active" | "Inactive";
            }
          }

          return {
            ...user,
            id: user.userId, // Map userId to id for frontend compatibility
            name: fullName, // Ensure name field is available
            fullName: fullName, // Ensure fullName field is available
            status: status,
            roleName: roleName,
            createdAt: user.dateCreated // Map dateCreated to createdAt for consistency
          };
        })
      );

      usersData.items = processedUsers;
    }

    return usersData;
  }

  // Get users by role (new API endpoint)
  static async getUsersByRole(role: string, organizationId?: string): Promise<InstructorsResponse> {
    const params = organizationId ? { organizationId } : {};
    const response = await httpClient.get(`/users/by-role/${role}`, { params });
    const data = response.data.data;
    // API returns an array directly, but we need to wrap it in the expected format
    if (Array.isArray(data)) {
      return {
        items: data,
        total: data.length,
      };
    }
    // If it's already in the expected format, return as is
    return data;
  }

  // Get a specific user by ID
  static async getUserById(id: string): Promise<User> {
    const response = await httpClient.get(`/users/${id}`);
    const user = response.data.data;

    // Ensure proper role information - prioritize roles array from API response
    let roleName: string | undefined;

    // If roles array is available in the API response, use it and ignore roleId completely
    if (user.roles && user.roles.length > 0) {
      roleName = user.roles[0].name;
    }
    // If no roles array, check if roleName is available
    else if (user.roleName) {
      roleName = user.roleName;
    }
    // If no roleName and no roles array, but roleId is available, fetch the role name
    else if (user.roleId) {
      roleName = await this.getRoleNameById(user.roleId);
    }

    // Combine firstName and lastName into fullName if not already present
    const fullName = user.fullName ||
      user.name ||
      `${user.firstName || ""} ${user.lastName || ""}`.trim() || "";

    // Convert status to proper format (1/0 -> Active/Inactive)
    let status: "Active" | "Inactive" = "Active";
    if (user.status !== undefined) {
      if (typeof user.status === "number") {
        status = user.status === 1 ? "Active" : "Inactive";
      } else if (typeof user.status === "string") {
        status = user.status as "Active" | "Inactive";
      }
    }

    return {
      ...user,
      name: fullName,
      fullName: fullName,
      status: status,
      roleName: roleName,
      // Preserve userOrganizations if it exists in the API response
      userOrganizations: user.userOrganizations || undefined
    };
  }

  // Delete a user
  static async deleteUser(id: string): Promise<void> {
    await httpClient.delete(`/users/${id}`);
  }

  // Delete current user's account
  static async deleteCurrentUser(confirmation: string): Promise<{ message: string }> {
    try {
      const response = await httpClient.delete("/users/me", {
        data: { confirmation }
      });
      return response.data;
    } catch (error: any) {
      console.error("Error deleting current user account:", error);

      // Handle specific error cases
      if (error.response?.status === 401) {
        throw new Error("Authentication required. Please log in again.");
      } else if (error.response?.status === 403) {
        throw new Error("You do not have permission to delete this account.");
      } else if (error.response?.status === 400) {
        throw new Error("Invalid confirmation. Please type 'DELETE' to confirm.");
      } else if (error.response?.status >= 500) {
        throw new Error("Server error occurred. Please try again later.");
      } else {
        throw new Error("Failed to delete account. Please try again.");
      }
    }
  }

  // Reset user password
  static async resetPassword(id: string): Promise<void> {
    await httpClient.post<ApiResponse<void>>(`/users/${id}/reset-password`);
  }

  // Export users to CSV
  static async exportUsersCsv(data: { userIds?: string[]; all?: string }): Promise<Blob> {
    const response = await httpClient.post(`/users/export-csv`, data, {
      responseType: 'blob',
    });
    return response.data;
  }

  static async getQuickStats(): Promise<QuickStats> {
    try {
      const response = await httpClient.get('/users/quick-stats');
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching quick stats:', error);
      throw error;
    }
  }
} 