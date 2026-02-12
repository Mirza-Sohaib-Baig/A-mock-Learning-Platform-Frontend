import { httpClient } from "@/config/http-client";
import type {
    CourseStatistics,
    LearnerCourse,
    LearnerCoursesQueryParams,
    LearnerCoursesResponse
} from "@/types/course";

// Favorite course interfaces
export interface FavoriteResponse {
  isFavorited: boolean;
  action: 'added_to_favorites' | 'removed_from_favorites';
  courseId: string;
  userId: string;
  timestamp: string;
}

export interface FavoriteStatusResponse {
  isFavorited: boolean;
  courseId: string;
}

export interface FavoriteMetadata {
  note?: string;
  priority?: 'low' | 'medium' | 'high';
}

// Learner Courses API Functions
export const learnerCoursesApi = {
  // Get all courses with filtering and pagination using the new tab-based endpoint
  getCourses: async (params: LearnerCoursesQueryParams = {}): Promise<LearnerCoursesResponse> => {
    try {
      // Use the new unified endpoint with tab parameter
      const response = await httpClient.get('/learner/courses', { params });
      console.log("Raw courses API response:", response.data);
      
      // API returns { code, status, message, data: { courses, total, page, limit, totalPages, ... } }
      const raw = response.data?.data ?? response.data;
      const courses = raw?.courses ?? raw?.items ?? (Array.isArray(raw) ? raw : []);
      const coursesData: LearnerCoursesResponse = {
        courses: Array.isArray(courses) ? courses : [],
        total: raw?.total ?? courses.length,
        page: raw?.page ?? 1,
        limit: raw?.limit ?? 12,
        totalPages: raw?.totalPages ?? 1,
        hasNextPage: raw?.hasNextPage ?? false,
        hasPrevPage: raw?.hasPrevPage ?? false,
      };
      return coursesData;
    } catch (error: any) {
      console.error('Error fetching courses:', error);
      throw error;
    }
  },

  // Get course statistics
  getCourseStatistics: async (): Promise<CourseStatistics> => {
    try {
      const response = await httpClient.get('/learner/courses/stats');
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching course statistics:', error);
      throw error;
    }
  },

  // Get a single course by ID
  getCourse: async (courseId: string): Promise<LearnerCourse> => {
    try {
      const response = await httpClient.get(`/learner/courses/${courseId}`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching course:', error);
      throw error;
    }
  },

  // Get courses by instructor
  getCoursesByInstructor: async (
    instructorId: string,
    params: LearnerCoursesQueryParams = {}
  ): Promise<LearnerCoursesResponse> => {
    try {
      const response = await httpClient.get(`/learner/courses/instructor/${instructorId}`, { params });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching instructor courses:', error);
      throw error;
    }
  },

  // Toggle course favorite status
  toggleFavorite: async (courseId: string, metadata?: FavoriteMetadata): Promise<FavoriteResponse> => {
    try {
      const response = await httpClient.post(`/learner/courses/${courseId}/favorite`, {
        courseId,
        metadata
      });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error toggling favorite:', error);
      throw error;
    }
  },

  // Get course favorite status
  getFavoriteStatus: async (courseId: string): Promise<FavoriteStatusResponse> => {
    try {
      const response = await httpClient.get(`/learner/courses/${courseId}/favorite/status`);
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching favorite status:', error);
      throw error;
    }
  },

  // Get user's favorite courses - now using the main endpoint with tab parameter
  getFavoriteCourses: async (params: LearnerCoursesQueryParams = {}): Promise<LearnerCoursesResponse> => {
    try {
      // Use the main endpoint with tab=favorites instead of separate endpoint
      const response = await httpClient.get('/learner/courses', { 
        params: { ...params, tab: 'favorites' }
      });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching favorite courses:', error);
      throw error;
    }
  },

  // Get course recommendations for the user
  getRecommendations: async (params: { limit?: number; excludeCourseId?: string } = {}): Promise<LearnerCoursesResponse> => {
    try {
      const response = await httpClient.get('/learner/courses/recommendations', { params });
      console.log("Raw recommendations API response:", response.data);
      
      // Handle different response structures
      let recommendationsData = response.data;
      
      if (response.data?.data) {
        recommendationsData = response.data.data;
        console.log("Using response.data.data structure for recommendations");
      } else if (response.data) {
        recommendationsData = response.data;
        console.log("Using direct response.data structure for recommendations");
      }
      
      console.log("Processed recommendations data:", recommendationsData);
      
      // If the response is an array of courses (direct format), wrap it in the expected structure
      if (Array.isArray(recommendationsData)) {
        return {
          courses: recommendationsData,
          total: recommendationsData.length,
          page: 1,
          limit: params.limit || 10,
          totalPages: 1,
        };
      }
      
      return recommendationsData;
    } catch (error: any) {
      console.error('Error fetching course recommendations:', error);
      throw error;
    }
  },
};
