"use client";

import { Header } from "@/components/header";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useOrganizationAdmins } from "@/hooks/use-organization-admins";
import { useOrganization } from "@/hooks/use-organizations";
import { OrganizationAdminsQueryParams } from "@/services/organization-admins-api";
import { OrganizationAdminFilters } from "@/types/organization-admin";
import { PaginationInfo } from "@/types/user";
import { useQueryClient } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { OrganizationAdminsFilters } from "./_components/organization-admins-filters";
import { OrganizationAdminsPagination } from "./_components/organization-admins-pagination";
import { OrganizationAdminsTable } from "./_components/organization-admins-table";
import { BackButton } from "@/app/(auth)/signup/_components/back-button";

export default function OrganizationAdminsPage() {
  const params = useParams();
  const orgId = params.orgId as string;
  const queryClient = useQueryClient();

  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch(
    "",
    3000
  );

  const [filters, setFilters] = useState<OrganizationAdminFilters>({
    search: "",
  });

  const [selectedAdmins, setSelectedAdmins] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  // Fetch organization details
  const { data: organization } = useOrganization(orgId);

  // Convert filters to API query parameters with debounced search
  const queryParams: OrganizationAdminsQueryParams = {
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue || undefined,
    organizationId: orgId,
  };

  // Fetch organization admins from API
  const {
    data: adminsData,
    isLoading: isLoadingAdmins,
    error: adminsError,
  } = useOrganizationAdmins(queryParams);

  // Update pagination when data changes
  useEffect(() => {
    if (adminsData) {
      setPagination((prev) => ({
        ...prev,
        totalEntries: adminsData.total || 0,
        totalPages: Math.ceil(
          (adminsData.total || 0) / pagination.entriesPerPage
        ),
      }));
    }
  }, [adminsData, pagination.entriesPerPage]);

  // Transform API data to match existing component expectations
  const currentAdmins =
    adminsData?.admins && Array.isArray(adminsData.admins)
      ? adminsData.admins.map((admin) => ({
          id: admin.userId,
          name: `${admin.firstName} ${admin.lastName}`,
          email: admin.email,
          username: admin.username,
          role: admin.role,
          status: admin.status,
          createdAt: admin.createdAt,
        }))
      : [];

  // Debug logging
  console.log("Organization admins data:", {
    adminsData,
    currentAdmins,
    isLoading: isLoadingAdmins,
    error: adminsError,
    orgId,
  });

  const handleSelectAdmin = (adminId: string) => {
    setSelectedAdmins((prev) =>
      prev.includes(adminId)
        ? prev.filter((id) => id !== adminId)
        : [...prev, adminId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedAdmins(selected ? currentAdmins.map((admin) => admin.id) : []);
  };

  const handleFiltersChange = (newFilters: OrganizationAdminFilters) => {
    // Only update the search input state, not the filters that trigger API calls
    setSearchValue(newFilters.search);
    // Keep other filters (if any) in the filters state, but don't include search
    const { search, ...otherFilters } = newFilters;
    setFilters((prev) => ({ ...prev, ...otherFilters }));
    // Reset to first page when filters change
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  const handleAdminCreated = () => {
    // Invalidate and refetch organization admins data
    console.log("Organization admin created, invalidating queries...");
    queryClient.invalidateQueries({ queryKey: ["organization-admins"] });
    queryClient.refetchQueries({
      queryKey: ["organization-admins", queryParams],
    });
  };

  const handleAdminUpdated = () => {
    // Invalidate and refetch organization admins data
    console.log("Organization admin updated, invalidating queries...");
    queryClient.invalidateQueries({ queryKey: ["organization-admins"] });
    queryClient.refetchQueries({
      queryKey: ["organization-admins", queryParams],
    });
  };

  return (
    <>
      <Header>
        {/* <div> */}
        <div className="flex items-center gap-2">
          <BackButton />
          <h5 className="font-semibold text-base text-foreground">
            {organization?.name
              ? `${organization.name}`
              : "Organization Admins"}
          </h5>
          </div>
        {/* </div> */}
      </Header>
      <div className="p-6 bg-gray-50 dark:bg-background">
        <OrganizationAdminsFilters
          filters={{ ...filters, search: searchValue }}
          onFiltersChange={handleFiltersChange}
          onAdminCreated={handleAdminCreated}
        />
        <OrganizationAdminsTable
          admins={currentAdmins}
          apiAdmins={adminsData?.admins || []}
          selectedAdmins={selectedAdmins}
          onSelectAdmin={handleSelectAdmin}
          onSelectAll={handleSelectAll}
          isLoading={isLoadingAdmins}
          error={adminsError}
          onAdminUpdated={handleAdminUpdated}
        />
        <OrganizationAdminsPagination
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
        />
      </div>
    </>
  );
}
