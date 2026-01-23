import { httpClient } from "@/config/http-client";

// API Types for Organizations
export interface ApiOrganization {
  organizationId: string;
  name: string;
  address?: string;
  email: string;
  logoUrl?: string;
  description?: string;
  phoneNumber?: string;
  website?: string;
  status: "active" | "inactive";
  config?: {
    theme?: string;
    features?: string[];
  };
  createdAt: string;
  updatedAt: string;
  logos?: {
    logo?: string;
    logoWithName?: string;
  };
}

export interface OrganizationsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface OrganizationsResponse {
  organizations: ApiOrganization[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// API Functions
export const organizationsApi = {
  // Get all organizations
  async getOrganizations(
    params: OrganizationsQueryParams = {}
  ): Promise<OrganizationsResponse> {
    const queryParams = new URLSearchParams();

    if (params.page) queryParams.append("page", params.page.toString());
    if (params.limit) queryParams.append("limit", params.limit.toString());
    if (params.search) queryParams.append("search", params.search);

    console.log("Fetching organizations with params:", params);
    const response = await httpClient.get(
      `/organizations?${queryParams.toString()}`
    );
    console.log("Organizations API response:", response.data);
    // The API returns data nested under a 'data' property
    return response.data.data;
  },

  // Get organization by ID
  async getOrganization(organizationId: string): Promise<ApiOrganization> {
    const response = await httpClient.get(`/organizations/${organizationId}`);
    return response.data.data;
  },

  // Create organization
  async createOrganization(data: {
    name: string;
    address?: string;
    email?: string;
    description?: string;
    phoneNumber?: string;
    website?: string;
    config?: {
      theme?: string;
      features?: string[];
    };
    logo: File;
    logoWithName: File;
  }): Promise<ApiOrganization> {
    console.log("Creating organization with data:", data);
    
    // Create FormData
    const formData = new FormData();
    
    // Add text fields
    formData.append("name", data.name);
    if (data.address) {
      formData.append("address", data.address);
    }
    if (data.email) {
      formData.append("email", data.email);
    }
    if (data.description) {
      formData.append("description", data.description);
    }
    if (data.phoneNumber) {
      formData.append("phoneNumber", data.phoneNumber);
    }
    if (data.website) {
      formData.append("website", data.website);
    }
    if (data.config) {
      formData.append("config", JSON.stringify(data.config));
    }
    
    // Add file fields
    formData.append("logo", data.logo);
    formData.append("logoWithName", data.logoWithName);
    
    const response = await httpClient.post("/organizations", formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    console.log("Create organization response:", response.data);
    return response.data.data;
  },

  // Update organization
  async updateOrganization(
    organizationId: string,
    data: Partial<ApiOrganization> & {
      logo?: File;
      logoWithName?: File;
      removeLogo?: boolean;
      removeLogoWithName?: boolean;
    }
  ): Promise<ApiOrganization> {
    // Check if we have files to upload or flags to remove logos
    const hasFiles = data.logo || data.logoWithName;
    const hasRemoveFlags = data.removeLogo || data.removeLogoWithName;
    
    if (hasFiles || hasRemoveFlags) {
      // Use FormData for file uploads
      const formData = new FormData();
      
      // Add text fields
      if (data.name) formData.append("name", data.name);
      if (data.address !== undefined) formData.append("address", data.address || "");
      if (data.email) formData.append("email", data.email);
      if (data.description !== undefined) formData.append("description", data.description || "");
      if (data.phoneNumber !== undefined) formData.append("phoneNumber", data.phoneNumber || "");
      if (data.website !== undefined) formData.append("website", data.website || "");
      if (data.status) formData.append("status", data.status);
      if (data.config) formData.append("config", JSON.stringify(data.config));
      
      // Add file fields if provided
      if (data.logo) {
        formData.append("logo", data.logo);
      }
      if (data.logoWithName) {
        formData.append("logoWithName", data.logoWithName);
      }
      
      // Add remove flags if provided
      if (data.removeLogo) {
        formData.append("removeLogo", "true");
      }
      if (data.removeLogoWithName) {
        formData.append("removeLogoWithName", "true");
      }
      
      const response = await httpClient.patch(
        `/organizations/${organizationId}`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data.data;
    } else {
      // Use JSON for regular updates without files
      const response = await httpClient.patch(
        `/organizations/${organizationId}`,
        data
      );
      return response.data.data;
    }
  },

  // Delete organization
  async deleteOrganization(organizationId: string): Promise<void> {
    await httpClient.delete(`/organizations/${organizationId}`);
  },

  // Get all organizations (simple list for dropdowns)
  async getAllOrganizations(): Promise<Array<{ organizationId: string; name: string }>> {
    const response = await httpClient.get("/organizations/all");
    // Handle both direct array response and nested data response
    return Array.isArray(response.data) ? response.data : (response.data?.data || []);
  },
};
