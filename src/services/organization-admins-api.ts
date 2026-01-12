import { httpClient } from "@/config/http-client";

// API Types for Organization Admins
export interface ApiOrganizationAdmin {
  userId: string;
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  organizationId: string;
  organizationName: string;
  role: string;
  roleId?: string; // Role ID from API
  isAdmin: boolean;
  status: "active" | "inactive";
  createdAt: string;
  updatedAt: string;
}

export interface OrganizationAdminsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  organizationId?: string;
}

export interface OrganizationAdminsResponse {
  admins: ApiOrganizationAdmin[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// API Functions
export const organizationAdminsApi = {
  // Get all organization admins
  async getOrganizationAdmins(
    params: OrganizationAdminsQueryParams = {}
  ): Promise<OrganizationAdminsResponse> {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.append("page", params.page.toString());
    if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.search) queryParams.append("search", params.search);
    if (params.organizationId)
      queryParams.append("organizationId", params.organizationId);

    console.log("Fetching organization admins with params:", params);
    const response = await httpClient.get(
      `/organizations/admins?${queryParams.toString()}`
    );
    console.log("Organization admins API response:", response.data);
    // The API returns data nested under a 'data' property
    return response.data.data;
  },

  // Create organization admin
  async createOrganizationAdmin(data: {
    email: string;
    firstName: string;
    lastName: string;
    username: string;
    password: string;
    organizationId: string;
    role: string;
    isAdmin: boolean;
  }): Promise<{
    user: {
      userId: string;
      email: string;
      username: string;
      firstName: string;
      lastName: string;
      status: number;
    };
    userOrganization: {
      userOrgId: string;
      userId: string;
      organizationId: string;
      isAdmin: boolean;
      role: string;
      status: string;
    };
    password: string;
  }> {
    console.log("Creating organization admin with data:", data);
    const response = await httpClient.post("/organizations/admins", data);
    console.log("Create organization admin response:", response.data);
    return response.data.data;
  },

  // Update organization admin
  async updateOrganizationAdmin(
    userId: string,
    organizationId: string,
    data: {
      firstName?: string;
      lastName?: string;
      email?: string;
      username?: string;
      password?: string;
      role?: string;
      isAdmin?: boolean;
      status?: "active" | "inactive";
    }
  ): Promise<ApiOrganizationAdmin> {
    console.log("Updating organization admin with data:", data);
    const response = await httpClient.patch(
      `/organizations/admins/${userId}/${organizationId}`,
      data
    );
    console.log("Update organization admin response:", response.data);
    return response.data.data;
  },

  // Remove organization admin
  async removeOrganizationAdmin(
    userId: string,
    organizationId: string
  ): Promise<void> {
    console.log("Removing organization admin:", userId, organizationId);
    await httpClient.delete(
      `/organizations/admins/${userId}/${organizationId}`
    );
  },
};
