import { EligibleStudentsApiService } from "@/services/eligible-students-api";
import { useQuery } from "@tanstack/react-query";

interface UseEligibleStudentsOptions {
  examIds: string[];
  page?: number;
  limit?: number;
  search?: string;
  enabled?: boolean;
}

export function useEligibleStudents({ 
  examIds, 
  page = 1, 
  limit = 10, 
  search = "", 
  enabled = true 
}: UseEligibleStudentsOptions) {
  return useQuery({
    queryKey: ["eligible-students", examIds, page, limit, search],
    queryFn: () => EligibleStudentsApiService.getEligibleStudents({ 
      examIds, 
      page, 
      limit, 
      search 
    }),
    enabled: enabled && examIds.length > 0,
    staleTime: 0, // Always fetch fresh data
  });
}
