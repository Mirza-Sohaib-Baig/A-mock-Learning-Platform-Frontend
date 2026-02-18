import { adminDashboardApi } from '@/services/admin-dashboard-api';
import { organizationsApi, OrganizationsQueryParams, OrganizationsResponse } from '@/services/organizations-api';
import { useQuery } from '@tanstack/react-query';

// Hook for organizations page - with pagination and filters
export const useOrganizations = (params?: OrganizationsQueryParams) => {
  return useQuery<OrganizationsResponse, Error>({
    queryKey: ['organizations', params],
    queryFn: () => organizationsApi.getOrganizations(params),
    enabled: !!params, // Only fetch when params are provided
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

// Hook for dashboard dropdown - simple list from superadmin or admin API
// isAdmin should be explicitly true for admin, false for superadmin, or undefined if not determined yet
export const useDashboardOrganizations = (isAdmin?: boolean, enabled: boolean = true) => {
  return useQuery<Array<{
    organizationId: string;
    name: string;
    status: string;
  }>, Error>({
    queryKey: ['dashboard-organizations', isAdmin],
    queryFn: async () => {
      // Explicitly pass boolean - only true means admin, false or undefined means superadmin
      const data = await adminDashboardApi.getOrganizations(isAdmin === true);
      // Ensure we always return an array
      return Array.isArray(data) ? data : [];
    },
    enabled: enabled, // Allow parent to control when to fetch
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

// Hook for getting all organizations (used in forms, filters, etc.)
export const useAllOrganizations = (isSuperadmin: boolean = false) => {
  return useQuery<Array<{ organizationId: string; name: string }>, Error>({
    queryKey: ['all-organizations', isSuperadmin],
    queryFn: () => organizationsApi.getAllOrganizations(),
    enabled: isSuperadmin, // Only fetch if user is superadmin
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
};

// Hook for getting single organization by ID
export const useOrganization = (organizationId: string | undefined) => {
  return useQuery({
    queryKey: ['organization', organizationId],
    queryFn: () => organizationsApi.getOrganization(organizationId!),
    enabled: !!organizationId,
    staleTime: 5 * 60 * 1000,
    refetchOnWindowFocus: false,
    retry: 2,
  });
};
