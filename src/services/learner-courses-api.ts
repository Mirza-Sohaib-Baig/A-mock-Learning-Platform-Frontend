import { httpClient } from "@/config/http-client";
import type {
  CourseStatistics,
  LearnerCourse,
  LearnerCoursesQueryParams,
  LearnerCoursesResponse
} from "@/types/course";

// Learner Courses API Functions
export const learnerCoursesApi = {
  // Get all courses with filtering and pagination
  getCourses: async (params: LearnerCoursesQueryParams = {}): Promise<LearnerCoursesResponse> => {
    try {
      const response = await httpClient.get('/learner/courses', { params });
      return response.data.data || response.data;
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
}; 