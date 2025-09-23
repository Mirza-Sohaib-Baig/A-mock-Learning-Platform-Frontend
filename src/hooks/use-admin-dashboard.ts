import { adminDashboardApi } from '@/services/admin-dashboard-api';
import { AdminDashboardData } from '@/types/admin-dashboard';
import { useQuery } from '@tanstack/react-query';

export const useAdminDashboard = () => {
  return useQuery<AdminDashboardData, Error>({
    queryKey: ['admin-dashboard'],
    queryFn: () => adminDashboardApi.getDashboardData(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
};
