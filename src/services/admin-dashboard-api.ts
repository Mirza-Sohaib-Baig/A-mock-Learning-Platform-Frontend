import { httpClient } from '@/config/http-client';
import {
    AdminDashboardData,
    AdminDashboardResponse,
    CoursePopularityData,
    CoursePopularityResponse
} from '@/types/admin-dashboard';

// Admin Dashboard API Service
export class AdminDashboardApiService {
  /**
   * Get admin dashboard data from v2 endpoint
   */
  static async getDashboardData(): Promise<AdminDashboardData> {
    try {
      const response = await httpClient.get<AdminDashboardResponse>('/admin/dashboard/v2');
      
      // Handle the wrapped response structure
      if (response.data?.data) {
        return response.data.data;
      }
      
      // If response doesn't have nested data structure, return the response data directly
      return response.data as unknown as AdminDashboardData;
    } catch (error: any) {
      console.error('Error fetching admin dashboard data:', error);
      
      // Extract error message from the API response
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error?.message || 
                          error.message || 
                          'Failed to fetch dashboard data';
      
      throw new Error(errorMessage);
    }
  }

  /**
   * Get course popularity data with filtering
   * Supports month, year, and date range parameters
   */
  static async getCoursePopularity(params?: {
    month?: string; // Format: YYYY-MM (e.g., "2024-01")
    year?: string; // Format: YYYY (e.g., "2024")
    startDate?: string; // Format: YYYY-MM-DD (e.g., "2024-01-01")
    endDate?: string; // Format: YYYY-MM-DD (e.g., "2024-01-31")
  }): Promise<CoursePopularityData> {
    try {
      const response = await httpClient.get<CoursePopularityResponse>('/admin/dashboard/course-popularity', {
        params
      });
      
      // Handle the wrapped response structure
      if (response.data?.data) {
        return response.data.data;
      }
      
      // If response doesn't have nested data structure, return the response data directly
      return response.data as unknown as CoursePopularityData;
    } catch (error: any) {
      console.error('Error fetching course popularity data:', error);
      
      // Extract error message from the API response
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error?.message || 
                          error.message || 
                          'Failed to fetch course popularity data';
      
      throw new Error(errorMessage);
    }
  }
}

// Export the service instance for convenience
export const adminDashboardApi = AdminDashboardApiService;
