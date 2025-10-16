import {
  organizationAdminsApi,
  OrganizationAdminsQueryParams,
} from "@/services/organization-admins-api";
import { useQuery } from "@tanstack/react-query";

export function useOrganizationAdmins(
  params: OrganizationAdminsQueryParams = {}
) {
  return useQuery({
    queryKey: ["organization-admins", params],
    queryFn: () => organizationAdminsApi.getOrganizationAdmins(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
