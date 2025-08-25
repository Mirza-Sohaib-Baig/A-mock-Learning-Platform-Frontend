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
  // Get all courses with filtering and pagination
  getCourses: async (params: LearnerCoursesQueryParams = {}): Promise<LearnerCoursesResponse> => {
    try {
      const response = await httpClient.get('/learner/courses', { params });
      console.log("Raw courses API response:", response.data);
      
      // Handle different response structures
      let coursesData = response.data;
      
      if (response.data?.data) {
        coursesData = response.data.data;
        console.log("Using response.data.data structure");
      } else if (response.data) {
        coursesData = response.data;
        console.log("Using direct response.data structure");
      }
      
      console.log("Processed courses data:", coursesData);
      console.log("Courses array:", coursesData.courses);
      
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

  // Get user's favorite courses
  getFavoriteCourses: async (params: LearnerCoursesQueryParams = {}): Promise<LearnerCoursesResponse> => {
    try {
      const response = await httpClient.get('/learner/courses/favorites', { params });
      return response.data.data || response.data;
    } catch (error: any) {
      console.error('Error fetching favorite courses:', error);
      throw error;
    }
  },
};
