import {
  organizationsApi,
  OrganizationsQueryParams,
} from "@/services/organizations-api";
import { useQuery } from "@tanstack/react-query";

export function useOrganizations(params: OrganizationsQueryParams = {}) {
  return useQuery({
    queryKey: ["organizations", params],
    queryFn: () => organizationsApi.getOrganizations(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useOrganization(organizationId: string) {
  return useQuery({
    queryKey: ["organization", organizationId],
    queryFn: () => organizationsApi.getOrganization(organizationId),
    enabled: !!organizationId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook to get all organizations for dropdowns (simple list)
// Only enabled for super admins to avoid 403 errors
export function useAllOrganizations(enabled: boolean = true) {
  return useQuery({
    queryKey: ["organizations", "all"],
    queryFn: () => organizationsApi.getAllOrganizations(),
    enabled: enabled, // Only fetch if enabled (should be true only for super admins)
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}