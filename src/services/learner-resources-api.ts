import { httpClient } from "@/config/http-client";

// Types for Learner Resources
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
  downloadUrl: string;
  url?: string;
  directUrl?: string;
  staticUrl?: string;
}

export interface LearnerResource {
  resourceId: string;
  title: string;
  format: string;
  content: string | null;
  isActive: boolean;
  downloadCount: number;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  category: {
    categoryId: string;
    name: string;
    description: string;
  };
  course: {
    courseId: string;
    title: string;
    publicCourseId: string;
  } | null;
  uploadedBy: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
  };
  userInteractions: {
    isFavorited: boolean;
    isLiked: boolean;
    isDisliked: boolean;
  };
  isEnrolledInCourse: boolean | null;
  statistics: {
    totalLikes: number;
    totalDislikes: number;
    totalFavorites: number;
  };
  attachments: ResourceAttachment[];
}

export interface ResourceFormat {
  key: string;
  value: string;
  label: string;
}

export interface LearnerResourcesResponse {
  items: LearnerResource[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface InteractionResponse {
  message: string;
  isActive: boolean;
}

export interface LearnerResourcesQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  format?: string;
  accessLevel?: string;
  courseId?: string;
  showFavoritesOnly?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  dateFrom?: string;
  dateTo?: string;
}

// Learner Resources API Functions
export const learnerResourcesApi = {
  // Get all resources with filtering and pagination
  getResources: async (params: LearnerResourcesQueryParams = {}): Promise<LearnerResourcesResponse> => {
    try {
      const response = await httpClient.get('/learner/resources', { params });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching resources:', error);
      throw error;
    }
  },

  // Get a single resource by ID
  getResource: async (id: string): Promise<LearnerResource> => {
    try {
      const response = await httpClient.get(`/learner/resources/${id}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching resource:', error);
      throw error;
    }
  },

  // Get available resource formats
  getFormats: async (): Promise<ResourceFormat[]> => {
    try {
      const response = await httpClient.get('/learner/resources/formats');
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching formats:', error);
      throw error;
    }
  },

  // Get available categories for filtering
  getCategories: async (): Promise<any[]> => {
    try {
      const response = await httpClient.get('/learner/resources/categories', {
        params: { limit: 100 } // Request more categories
      });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching categories:', error);
      throw error;
    }
  },

  // Like a resource
  likeResource: async (id: string): Promise<InteractionResponse> => {
    const response = await httpClient.post(`/learner/resources/${id}/like`);
    return response.data.data || response.data;
  },

  // Dislike a resource
  dislikeResource: async (id: string): Promise<InteractionResponse> => {
    const response = await httpClient.post(`/learner/resources/${id}/dislike`);
    return response.data.data || response.data;
  },

  // Favorite a resource
  favoriteResource: async (id: string): Promise<InteractionResponse> => {
    const response = await httpClient.post(`/learner/resources/${id}/favorite`);
    return response.data.data || response.data;
  },

  // Generic interaction endpoint
  toggleInteraction: async (id: string, type: 'like' | 'dislike' | 'favorite'): Promise<InteractionResponse> => {
    const response = await httpClient.post(`/learner/resources/${id}/interactions`, null, {
      params: { type }
    });
    return response.data.data || response.data;
  },

  // Increment download count
  incrementDownload: async (id: string): Promise<void> => {
    await httpClient.post(`/learner/resources/${id}/download`);
  },

  // Download complete resource package
  downloadPackage: async (id: string): Promise<Blob> => {
    const response = await httpClient.get(`/learner/resources/${id}/download-package`, {
      responseType: 'blob',
      headers: {
        'Accept': 'application/zip',
      },
    });
    return response.data;
  },

  // Get user's favorite resources
  getFavorites: async (params: { page?: number; limit?: number } = {}): Promise<LearnerResourcesResponse> => {
    try {
      const response = await httpClient.get('/learner/resources/favorites', { params });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching favorites:', error);
      throw error;
    }
  },

  // Get course-specific resources
  getCourseResources: async (courseId: string, params: LearnerResourcesQueryParams = {}): Promise<LearnerResourcesResponse> => {
    try {
      const response = await httpClient.get(`/learner/courses/${courseId}/resources`, { params });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching course resources:', error);
      throw error;
    }
  },
}; 