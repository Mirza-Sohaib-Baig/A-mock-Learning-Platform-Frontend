import { httpClient } from '@/config/http-client';
import {
  InstructorDashboardData,
  InstructorDashboardResponse
} from '@/types/instructor-dashboard';

/**
 * Instructor Dashboard API Service
 * Fetches dashboard data for instructor users
 */
export class InstructorDashboardApiService {
  /**
   * Get instructor dashboard data
   * Endpoint: GET /instructor/dashboard
   * Automatically extracts instructor ID and organization ID from JWT token
   */
  static async getDashboardData(): Promise<InstructorDashboardData> {
    try {
      const response = await httpClient.get<InstructorDashboardResponse>('/instructor/dashboard');
      
      // Handle the wrapped response structure
      if (response.data?.data) {
        return response.data.data;
      }
      
      // If response doesn't have nested data structure, return the response data directly
      // Some APIs return data directly without wrapping
      if (response.data?.totalStudentsTaught || response.data?.totalAssignedCourses || response.data?.assignedEvents) {
        return {
          totalStudentsTaught: response.data.totalStudentsTaught || { total: 0 },
          totalAssignedCourses: response.data.totalAssignedCourses || { total: 0, courses: [] },
          activeLearners: response.data.activeLearners || { total: 0 },
          assignedEvents: response.data.assignedEvents || { total: 0, events: [] }
        };
      }
      
      // Return empty data structure if response is empty
      return {
        totalStudentsTaught: { total: 0 },
        totalAssignedCourses: { total: 0, courses: [] },
        activeLearners: { total: 0 },
        assignedEvents: { total: 0, events: [] }
      };
    } catch (error: any) {
      console.error('Error fetching instructor dashboard data:', error);
      
      // Extract error message from the API response
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error?.message || 
                          error.message || 
                          'Failed to fetch dashboard data';
      
      throw new Error(errorMessage);
    }
  }
}

// Export the service instance for convenience
export const instructorDashboardApi = InstructorDashboardApiService;

