import { instructorDashboardApi } from '@/services/instructor-dashboard-api';
import { InstructorDashboardData } from '@/types/instructor-dashboard';
import { useQuery } from '@tanstack/react-query';

/**
 * Hook to fetch instructor dashboard data
 * Automatically calls the API when the component mounts
 */
export const useInstructorDashboard = () => {
  return useQuery<InstructorDashboardData, Error>({
    queryKey: ['instructor-dashboard'],
    queryFn: () => instructorDashboardApi.getDashboardData(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    refetchOnMount: "always", // Refetch when Home is clicked so dashboard data is fresh
    retry: 2,
  });
};

