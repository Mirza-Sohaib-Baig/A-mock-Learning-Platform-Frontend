import { httpClient } from "@/config/http-client";

// Types for Resources
export interface ResourceAttachment {
  attachmentId: string;
  originalName: string;
  fileName: string;
  filePath: string;
  mimeType: string;
  fileSize: string;
  type: string;
  field: string;
  downloadCount: number;
  createdAt: string;
  url?: string;
  directUrl?: string;
  staticUrl?: string;
}

export interface Resource {
  resourceId: string;
  title: string;
  categoryId: string;
  format: string;
  courseId: string | null;
  uploadedById: string;
  content: string | null;
  isActive: boolean;
  downloadCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  // NEW DIGITAL OCEAN FIELDS
  bucketUrl?: string | null;        // Full DO URL
  fileKey?: string | null;          // DO file path
  directUrl?: string | null;        // Direct access URL
  category: Category;
  course?: {
    courseId: string;
    title: string;
  };
  uploadedBy: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  attachments?: ResourceAttachment[];
}

export interface Category {
  categoryId: string;
  name: string;
  description: string | null;
  type: string;
  color: string | null;
  icon: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ResourceFormat {
  key: string;
  value: string;
  label: string;
}

// Request Types
export interface CreateResourceRequest {
  title: string;
  categoryId?: string;
  format: string;
  courseId?: string;
  content?: string;
  images?: File[];
  fileKey?: string;  // NEW: For Digital Ocean file uploads
  organizationId?: string;  // For super admin to associate resource with organization
}

export interface UpdateResourceRequest {
  title?: string;
  categoryId?: string;
  format?: string;
  courseId?: string;
  content?: string;
  linkUrl?: string;  // For link format resources
  isActive?: boolean;
  images?: File[];
  fileKey?: string;  // For Digital Ocean file uploads
}

// Query Parameters
export interface ResourcesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  format?: string;
  courseId?: string;
  uploadedById?: string;
}

export interface CategoriesQueryParams {
  type?: string;
  isActive?: boolean;
}

// API Response Types
export interface ResourcesResponse {
  items: Resource[];
  total: number;
}

// Resources API Functions
export const resourcesApi = {
  // Create a new resource
  createResource: async (data: CreateResourceRequest): Promise<Resource> => {
    // Check if this is a video resource - videos use a separate endpoint
    if (data.format === 'video') {
      // VIDEOS: Use dedicated video endpoint with JSON only
      if (!data.fileKey) {
        throw new Error('Video resources require fileKey from multipart upload');
      }
      
      const response = await httpClient.post('/resources/video', {
        title: data.title,
        categoryId: data.categoryId,
        format: data.format, // Must be "video"
        courseId: data.courseId,
        fileKey: data.fileKey, // Required from multipart upload
        ...(data.organizationId && { organizationId: data.organizationId }),
      });
      return response.data.data || response.data;
    }
    
    // NON-VIDEOS: Use regular endpoint
    if (data.fileKey) {
      // Digital Ocean flow for non-video files - send JSON with fileKey
      const response = await httpClient.post('/resources', {
        title: data.title,
        categoryId: data.categoryId,
        format: data.format,
        courseId: data.courseId,
        content: data.content,
        fileKey: data.fileKey,
        ...(data.organizationId && { organizationId: data.organizationId }),
      });
      return response.data.data || response.data;
    } else {
      // FormData flow for files/attachments
      const formData = new FormData();
      
      // Add text fields
      formData.append('title', data.title);
      if (data.categoryId) {
        formData.append('categoryId', data.categoryId);
      }
      formData.append('format', data.format);
      if (data.courseId) {
        formData.append('courseId', data.courseId);
      }
      if (data.content) {
        formData.append('content', data.content);
      }
      if (data.organizationId) {
        formData.append('organizationId', data.organizationId);
      }
      
      // Add image files
      if (data.images && data.images.length > 0) {
        data.images.forEach((image, index) => {
          formData.append(`images`, image);
        });
      }
      
      const response = await httpClient.post('/resources', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return response.data.data || response.data;
    }
  },

  // Get all resources with filtering
  getResources: async (params?: ResourcesQueryParams): Promise<ResourcesResponse> => {
    const response = await httpClient.get('/resources', { params });
    // Extract the data from the wrapped response
    return response.data.data || response.data;
  },

  // Get a single resource
  getResource: async (id: string): Promise<Resource> => {
    const response = await httpClient.get(`/resources/${id}`);
    // Extract the data from the wrapped response
    return response.data.data || response.data;
  },

  // Update a resource
  updateResource: async (id: string, data: UpdateResourceRequest): Promise<Resource> => {
    const formData = new FormData();
    
    // Add text fields
    if (data.title) {
      formData.append('title', data.title);
    }
    if (data.categoryId) {
      formData.append('categoryId', data.categoryId);
    }
    if (data.format) {
      formData.append('format', data.format);
    }
    if (data.courseId) {
      formData.append('courseId', data.courseId);
    }
    if (data.content) {
      formData.append('content', data.content);
    }
    if (data.isActive !== undefined) {
      formData.append('isActive', data.isActive.toString());
    }
    
    // Add image files
    if (data.images && data.images.length > 0) {
      data.images.forEach((image, index) => {
        formData.append(`images`, image);
      });
    }
    
    const response = await httpClient.put(`/resources/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    // Extract the data from the wrapped response
    return response.data.data || response.data;
  },

  // Delete a resource (soft delete)
  deleteResource: async (id: string): Promise<void> => {
    await httpClient.delete(`/resources/${id}`);
  },

  // Increment download count
  incrementDownload: async (id: string): Promise<void> => {
    await httpClient.post(`/resources/${id}/download`);
  },

  // Download complete resource package (ZIP)
  downloadPackage: async (id: string): Promise<Blob> => {
    const response = await httpClient.get(`/resources/${id}/download-package`, {
      responseType: 'blob',
      headers: {
        'Accept': 'application/zip',
      },
    });
    return response.data;
  },

  // Delete an attachment
  deleteAttachment: async (resourceId: string, attachmentId: string): Promise<void> => {
    await httpClient.delete(`/resources/${resourceId}/attachments/${attachmentId}`);
  },

  // Get available resource formats
  getFormats: async (): Promise<ResourceFormat[]> => {
    const response = await httpClient.get('/resources/formats');
    // Handle potential response wrapping
    const data = Array.isArray(response.data) ? response.data : response.data.data || response.data;
    return data;
  },
};

// Categories API Functions
export const categoriesApi = {
  // Get all categories
  getCategories: async (params?: CategoriesQueryParams): Promise<Category[]> => {
    const response = await httpClient.get('/categories', { params });
    // Handle potential response wrapping
    return Array.isArray(response.data) ? response.data : response.data.data || response.data;
  },

  // Get resource-specific categories
  getResourceCategories: async (): Promise<Category[]> => {
    const response = await httpClient.get('/categories/resource');
    // Handle potential response wrapping
    const data = Array.isArray(response.data) ? response.data : response.data.data || response.data;
    return data;
  },
}; 