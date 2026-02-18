import { httpClient } from '@/config/http-client';
import {
    AdminDashboardData,
    AdminDashboardResponse,
    CoursePopularityData,
    CoursePopularityResponse
} from '@/types/admin-dashboard';

// Admin Dashboard API Service - Updated to use Superadmin Dashboard API
export class AdminDashboardApiService {
  /**
   * Get admin dashboard data
   * For superadmin: uses /superadmin/dashboard endpoint
   * For admin (V3): uses /admin/dashboard/v3 endpoint
   * For regular admin (legacy): uses /admin/dashboard/ endpoint
   */
  static async getDashboardData(params?: {
    organizationId?: string;
    includeVisualization?: boolean;
    month?: string; // Format: YYYY-MM (e.g., "2024-01")
    year?: string; // Format: YYYY (e.g., "2024")
    startDate?: string; // Format: YYYY-MM-DD (e.g., "2024-01-01")
    endDate?: string; // Format: YYYY-MM-DD (e.g., "2024-12-31")
    isSuperadmin?: boolean; // Flag to determine which endpoint to use
    isAdmin?: boolean; // Flag to determine if using admin V3 endpoint
  }): Promise<AdminDashboardData> {
    try {
      // Check if user is superadmin - use explicit flag, don't rely on organizationId
      const isSuperadmin = params?.isSuperadmin === true;
      const isAdmin = params?.isAdmin === true;
      
      if (isSuperadmin) {
        // Superadmin dashboard endpoint
        const queryParams: any = {};
        
        if (params?.organizationId) {
          queryParams.organizationId = params.organizationId;
        }
        
        if (params?.includeVisualization !== undefined) {
          queryParams.includeVisualization = params.includeVisualization.toString();
        }
        
        if (params?.month) {
          queryParams.month = params.month;
        }
        
        if (params?.year) {
          queryParams.year = params.year;
        }
        
        if (params?.startDate) {
          queryParams.startDate = params.startDate;
        }
        
        if (params?.endDate) {
          queryParams.endDate = params.endDate;
        }
        
        const response = await httpClient.get<AdminDashboardResponse>('/superadmin/dashboard', {
          params: queryParams
        });
        
        // Handle the wrapped response structure
        if (response.data?.data) {
          return response.data.data;
        }
        
        // If response doesn't have nested data structure, return the response data directly
        return response.data as unknown as AdminDashboardData;
      } else if (isAdmin) {
        // Admin V3 dashboard endpoint
        const queryParams: any = {};
        
        if (params?.organizationId) {
          queryParams.organizationId = params.organizationId;
        }
        
        const response = await httpClient.get<AdminDashboardResponse>('/admin/dashboard/v3', {
          params: queryParams
        });
        
        // Handle the wrapped response structure
        if (response.data?.data) {
          return response.data.data;
        }
        
        // If response doesn't have nested data structure, return the response data directly
        return response.data as unknown as AdminDashboardData;
      } else {
        // Regular admin dashboard endpoint (legacy)
        const response = await httpClient.get<AdminDashboardResponse>('/admin/dashboard/');
        
        // Handle the wrapped response structure
        if (response.data?.data) {
          return response.data.data;
        }
        
        // If response doesn't have nested data structure, return the response data directly
        return response.data as unknown as AdminDashboardData;
      }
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
   * Only for superadmin - admin V3 doesn't have this endpoint
   */
  static async getCoursePopularity(params?: {
    organizationId?: string;
    month?: string; // Format: YYYY-MM (e.g., "2024-01")
    year?: string; // Format: YYYY (e.g., "2024")
    startDate?: string; // Format: YYYY-MM-DD (e.g., "2024-01-01")
    endDate?: string; // Format: YYYY-MM-DD (e.g., "2024-12-31")
    isAdmin?: boolean; // Flag to determine if user is admin (not superadmin)
  }): Promise<CoursePopularityData> {
    try {
      // Admin V3 doesn't have a separate course popularity endpoint
      // Return empty data if admin role
      if (params?.isAdmin === true) {
        return {
          courses: [],
          filterPeriod: "All time"
        };
      }

      const queryParams: any = {
        includeVisualization: 'true'
      };
      
      if (params?.organizationId) {
        queryParams.organizationId = params.organizationId;
      }
      
      if (params?.month) {
        queryParams.month = params.month;
      }
      
      if (params?.year) {
        queryParams.year = params.year;
      }
      
      if (params?.startDate) {
        queryParams.startDate = params.startDate;
      }
      
      if (params?.endDate) {
        queryParams.endDate = params.endDate;
      }
      
      const response = await httpClient.get<AdminDashboardResponse>('/superadmin/dashboard', {
        params: queryParams
      });
      
      // Handle the wrapped response structure
      if (response.data?.data) {
        const dashboardData = response.data.data;
        // Transform coursePopularityVisualization to CoursePopularityData format
        if (dashboardData.coursePopularityVisualization) {
          const viz = dashboardData.coursePopularityVisualization as { courses: Array<{ courseName: string; learnersEnrolled: number; learnersCompleted?: number }>; filterPeriod: string; complete?: number };
          return {
            courses: viz.courses.map(course => ({
              courseName: course.courseName,
              learnersEnrolled: course.learnersEnrolled,
              learnersCompleted: course.learnersCompleted
            })),
            filterPeriod: viz.filterPeriod,
            complete: viz.complete
          };
        }
      }
      
      // Return empty data if visualization is not available
      return {
        courses: [],
        filterPeriod: "All time"
      };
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

  /**
   * Get organizations list for dropdown
   * For superadmin: uses /superadmin/dashboard/organizations
   * For admin: uses /admin/organizations
   */
  static async getOrganizations(isAdmin?: boolean): Promise<Array<{
    organizationId: string;
    name: string;
    status: string;
  }>> {
    try {
      // Explicitly check if isAdmin is true (not just truthy)
      // If undefined or false, use superadmin endpoint
      const endpoint = isAdmin === true ? '/admin/organizations' : '/superadmin/dashboard/organizations';
      const response = await httpClient.get(endpoint);
      
      // Handle different response structures
      let organizations: Array<{
        organizationId: string;
        name: string;
        status: string;
      }> = [];
      
      if (response.data) {
        // If response.data is an array, use it directly
        if (Array.isArray(response.data)) {
          organizations = response.data;
        }
        // If response.data.data exists and is an array, use that
        else if (response.data.data && Array.isArray(response.data.data)) {
          organizations = response.data.data;
        }
        // If response.data is an object with organizations array
        else if (response.data.organizations && Array.isArray(response.data.organizations)) {
          organizations = response.data.organizations;
        }
      }
      
      return organizations;
    } catch (error: any) {
      console.error('Error fetching organizations:', error);
      
      const errorMessage = error.response?.data?.message || 
                          error.response?.data?.error?.message || 
                          error.message || 
                          'Failed to fetch organizations';
      
      throw new Error(errorMessage);
    }
  }
}

// Export the service instance for convenience
export const adminDashboardApi = AdminDashboardApiService;
