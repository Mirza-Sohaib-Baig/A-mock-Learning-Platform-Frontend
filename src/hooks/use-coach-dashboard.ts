import { coachDashboardApi } from '@/services/coach-dashboard-api';
import { CoachDashboardData } from '@/types/coach-dashboard';
import { useQuery } from '@tanstack/react-query';

/**
 * Hook to fetch coach dashboard data
 * Automatically calls the API when the component mounts
 */
export const useCoachDashboard = () => {
  return useQuery<CoachDashboardData, Error>({
    queryKey: ['coach-dashboard'],
    queryFn: () => coachDashboardApi.getDashboardData(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: "always", // Refetch when Home is clicked so dashboard data is fresh
    retry: 2,
  });
};

