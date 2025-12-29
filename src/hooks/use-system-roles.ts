import { useQuery } from "@tanstack/react-query";
import { RolesApiService } from "@/services/roles-api";

export function useSystemRoles(organizationId: string) {
  return useQuery({
    queryKey: ["system-roles", organizationId],
    queryFn: () => RolesApiService.getSystemRolesForOrganization(organizationId),
    enabled: !!organizationId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}


