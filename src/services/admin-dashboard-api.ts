import { httpClient } from '@/config/http-client';
import {
    AdminDashboardData,
    AdminDashboardResponse
} from '@/types/admin-dashboard';

// Admin Dashboard API Service
export class AdminDashboardApiService {
  /**
   * Get admin dashboard data
   */
  static async getDashboardData(): Promise<AdminDashboardData> {
    try {
      const response = await httpClient.get<AdminDashboardResponse>('/admin/dashboard');
      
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
}

// Export the service instance for convenience
export const adminDashboardApi = AdminDashboardApiService;
