import { useQuery } from "@tanstack/react-query";
import { getMyLearnerDashboard } from "@/services/my-learner-api";
import type { MyLearnerDashboardFilters } from "@/types/my-learner-dashboard";

export function useMyLearnerDashboard(
  userId: string | null,
  filters: MyLearnerDashboardFilters
) {
  return useQuery({
    queryKey: ["my-learner-dashboard", userId, filters],
    queryFn: () => getMyLearnerDashboard(userId!, filters),
    enabled: !!userId,
  });
}
