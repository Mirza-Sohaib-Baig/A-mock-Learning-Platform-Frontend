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
    system_roles?: boolean;
  } = {}): Promise<RoleWithPermissions[]> {
    const response = await httpClient.get<GetRolesApiResponse>("/roles", {
      params,
    });
    
    // Handle the actual API response structure with items array
    const items = response.data.data.items || response.data.data || [];
    
    // Normalize roles: convert allowedPermissions to permissions if needed for backward compatibility
    return items.map((role, index) => {
      // Generate id if missing (use persona or name as fallback)
      const roleId = role.id || role.persona || role.name || `role-${index}`;
      
      // Determine permissions: prefer permissions, fallback to allowedPermissions
      // The new API response uses allowedPermissions, so convert it to permissions for backward compatibility
      const permissions = role.permissions || (role.allowedPermissions as any) || {};
      
      // Use persona as name if name is not available (new API uses persona)
      const roleName = role.name || role.persona || "";
      
      // Calculate permission count if not provided
      let permissionCount = (role as any).permissionCount;
      if (permissionCount === undefined && permissions) {
        let count = 0;
        Object.values(permissions).forEach((module: any) => {
          if (module && typeof module === 'object') {
            Object.values(module).forEach((func: any) => {
              if (func && typeof func === 'object') {
                Object.values(func).forEach((isEnabled: any) => {
                  if (isEnabled === true) count++;
                });
              }
            });
          }
        });
        permissionCount = count;
      }
      
      return {
        ...role,
        id: roleId,
        name: roleName,
        permissions: permissions,
        // Preserve allowedPermissions for reference (in case needed)
        allowedPermissions: role.allowedPermissions || role.permissions,
        permissionCount: permissionCount,
      };
    });
  }

  /**
   * Get system roles (and org roles) for a specific organization (dropdown use-case)
   * Endpoint (per docs): GET /api/roles/system-roles?organizationId=XXXXX
   */
  static async getSystemRolesForOrganization(organizationId: string): Promise<{ id: string; name: string }[]> {
    const response = await httpClient.get<{ data: any }>("/roles/system-roles", {
      params: { organizationId },
    });

    // Backend returns an array; sometimes may be wrapped. Normalize defensively.
    const raw = (response as any)?.data?.data ?? (response as any)?.data;
    const items: any[] = Array.isArray(raw) ? raw : Array.isArray(raw?.items) ? raw.items : [];

    return items
      .filter((r) => r?.id && r?.name)
      .map((r) => ({ id: String(r.id), name: String(r.name) }));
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

  // Get role permissions by role ID
  static async getRolePermissions(roleId: string): Promise<ApiPermission[]> {
    const response = await httpClient.get<ApiResponse<{ roleId: string; roleName: string; permissions: ApiPermission[] }>>(`/roles/${roleId}/permissions`);
    return response.data.data.permissions || [];
  }

  // Export roles to CSV
  static async exportRolesCsv(data: { exportAll?: string } | { roleIds: string[] }): Promise<Blob> {
    const response = await httpClient.post("/roles/export-csv", data, {
      responseType: "blob",
    });
    return response.data;
  }
} 