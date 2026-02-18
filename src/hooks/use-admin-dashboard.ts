import { adminDashboardApi } from '@/services/admin-dashboard-api';
import { AdminDashboardData } from '@/types/admin-dashboard';
import { useQuery } from '@tanstack/react-query';

export const useAdminDashboard = (
  organizationId?: string, 
  isSuperadmin?: boolean,
  isAdmin?: boolean
) => {
  // Only enable query when we know the role (isSuperadmin or isAdmin should be determined)
  // If both are false/undefined, it means legacy admin, which is also fine
  const enabled = isSuperadmin !== undefined || isAdmin !== undefined || true; // Always enable for now, but can be made conditional if needed
  
  return useQuery<AdminDashboardData, Error>({
    queryKey: ['admin-dashboard', organizationId, isSuperadmin, isAdmin],
    queryFn: () => adminDashboardApi.getDashboardData({ 
      includeVisualization: isSuperadmin ? true : undefined,
      organizationId: organizationId || undefined,
      isSuperadmin: isSuperadmin === true, // Explicitly check for true
      isAdmin: isAdmin === true // Explicitly check for true
    }),
    enabled: enabled,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: "always", // Refetch when Home is clicked so dashboard data is fresh
    retry: 2,
  });
};
