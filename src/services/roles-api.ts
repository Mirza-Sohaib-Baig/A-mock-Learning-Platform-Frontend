import { httpClient } from "@/config/http-client";
import {
  CreateRoleRequest,
  CreateRoleResponse,
  GetRolesResponse,
  GetPermissionsResponse,
  RoleWithPermissions,
  ApiResponse,
  GetRolesApiResponse,
  GetRoleApiResponse,
  GetPermissionsApiResponse,
  Permission,
  ApiPermission,
} from "@/types/permission";

export class RolesApiService {
  // Create a new role
  static async createRole(data: CreateRoleRequest): Promise<CreateRoleResponse> {
    const response = await httpClient.post<ApiResponse<CreateRoleResponse>>("/roles", data);
    return response.data.data;
  }

  // Get all roles with pagination and filters
  static async getRoles(params: {
    page?: number;
    limit?: number;
    search?: string;
    status?: string;
    system_role?: boolean;
  } = {}): Promise<RoleWithPermissions[]> {
    const response = await httpClient.get<GetRolesApiResponse>("/roles", {
      params,
    });
    // Handle the actual API response structure with items array
    return response.data.data.items || response.data.data || [];
  }

  // Get a specific role by ID
  static async getRoleById(id: string): Promise<RoleWithPermissions> {
    const response = await httpClient.get<GetRoleApiResponse>(`/roles/${id}`);
    return response.data.data;
  }

  // Update a role using PUT method
  static async updateRole(id: string, data: CreateRoleRequest): Promise<CreateRoleResponse> {
    const response = await httpClient.put<ApiResponse<CreateRoleResponse>>(`/roles/${id}`, data);
    return response.data.data;
  }

  // Update a role using PATCH method
  static async patchRole(id: string, data: Partial<CreateRoleRequest>): Promise<CreateRoleResponse> {
    const response = await httpClient.patch<ApiResponse<CreateRoleResponse>>(`/roles/${id}`, data);
    return response.data.data;
  }

  // Update role status using the correct endpoint
  static async updateRoleStatus(id: string, status: boolean): Promise<RoleWithPermissions> {
    const response = await httpClient.patch<ApiResponse<RoleWithPermissions>>(`/roles/${id}/status`, {
      status
    });
    return response.data.data;
  }

  // Delete a role
  static async deleteRole(id: string): Promise<void> {
    await httpClient.delete(`/roles/${id}`);
  }

  // Get all permissions
  static async getPermissions(): Promise<ApiPermission[]> {
    const response = await httpClient.get<GetPermissionsApiResponse>("/permissions");
    return response.data.data;
  }

  // Export roles to CSV
  static async exportRolesCsv(data: { exportAll?: string } | { roleIds: string[] }): Promise<Blob> {
    const response = await httpClient.post("/roles/export-csv", data, {
      responseType: "blob",
    });
    return response.data;
  }
} 