import { httpClient } from '@/config/http-client';
import {
  CoachDashboardData,
  CoachDashboardResponse
} from '@/types/coach-dashboard';

/**
 * Coach Dashboard API Service
 * Fetches dashboard data for coach users
 */
export class CoachDashboardApiService {
  /**
   * Get coach dashboard data
   * Endpoint: GET /coach/dashboard
   * Automatically extracts coach ID and organization ID from JWT token
   */
  static async getDashboardData(): Promise<CoachDashboardData> {
    try {
      const response = await httpClient.get<CoachDashboardResponse>('/coach/dashboard');
      
      // Handle the wrapped response structure
      if (response.data?.data) {
        return response.data.data;
      }
      
      // If response doesn't have nested data structure, return the response data directly
      // Some APIs return data directly without wrapping
      if (response.data?.assignedStudents || response.data?.uniqueStudentsCoached || response.data?.flaggedStudents) {
        return {
          assignedStudents: response.data.assignedStudents || { total: 0 },
          uniqueStudentsCoached: response.data.uniqueStudentsCoached || { total: 0 },
          flaggedStudents: response.data.flaggedStudents || {
            count: {
              total: 0,
              open: 0,
              inProgress: 0,
              resolved: 0,
              closed: 0
            }
          }
        };
      }
      
      // Return empty data structure if response is empty
      return {
        assignedStudents: { total: 0 },
        uniqueStudentsCoached: { total: 0 },
        flaggedStudents: {
          count: {
            total: 0,
            open: 0,
            inProgress: 0,
            resolved: 0,
            closed: 0
          }
        }
      };
    } catch (error: any) {
      console.error('Error fetching coach dashboard data:', error);
      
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
export const coachDashboardApi = CoachDashboardApiService;

