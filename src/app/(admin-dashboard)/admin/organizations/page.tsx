"use client";

import { Header } from "@/components/header";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useOrganizations } from "@/hooks/use-organizations";
import { OrganizationsQueryParams } from "@/services/organizations-api";
import { OrganizationFilters } from "@/types/organization";
import { PaginationInfo } from "@/types/user";
import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { OrganizationsFilters } from "./_components/organizations-filters";
import { OrganizationsPagination } from "./_components/organizations-pagination";
import { OrganizationsTable } from "./_components/organizations-table";

export default function OrganizationsPage() {
  const queryClient = useQueryClient();

  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch(
    "",
    3000
  );

  const [filters, setFilters] = useState<OrganizationFilters>({
    search: "",
  });

  const [selectedOrganizations, setSelectedOrganizations] = useState<string[]>(
    []
  );

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  // Convert filters to API query parameters with debounced search
  const queryParams: OrganizationsQueryParams = {
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue || undefined,
  };

  // Fetch organizations from API
  const {
    data: organizationsData,
    isLoading: isLoadingOrganizations,
    error: organizationsError,
  } = useOrganizations(queryParams);

  // Update pagination when data changes
  useEffect(() => {
    if (organizationsData) {
      setPagination((prev) => ({
        ...prev,
        totalEntries: organizationsData.total || 0,
        totalPages: Math.ceil(
          (organizationsData.total || 0) / pagination.entriesPerPage
        ),
      }));
    }
  }, [organizationsData, pagination.entriesPerPage]);

  // Transform API data to match existing component expectations
  const currentOrganizations =
    organizationsData?.organizations &&
    Array.isArray(organizationsData.organizations)
      ? organizationsData.organizations.map((organization) => ({
          id: organization.organizationId,
          name: organization.name,
          email: organization.email,
          status: organization.status,
          createdAt: organization.createdAt,
        }))
      : [];

  // Debug logging
  console.log("Organizations data:", {
    organizationsData,
    currentOrganizations,
    isLoading: isLoadingOrganizations,
    error: organizationsError,
  });

  const handleSelectOrganization = (organizationId: string) => {
    setSelectedOrganizations((prev) =>
      prev.includes(organizationId)
        ? prev.filter((id) => id !== organizationId)
        : [...prev, organizationId]
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedOrganizations(
      selected
        ? currentOrganizations.map((organization) => organization.id)
        : []
    );
  };

  const handleFiltersChange = (newFilters: OrganizationFilters) => {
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

  const handleOrganizationCreated = () => {
    // Invalidate and refetch organizations data
    console.log("Organization created, invalidating queries...");
    queryClient.invalidateQueries({ queryKey: ["organizations"] });

    // Also refetch the current query
    queryClient.refetchQueries({ queryKey: ["organizations", queryParams] });
  };

  const handleOrganizationUpdated = () => {
    // Invalidate and refetch organizations data
    console.log("Organization updated, invalidating queries...");
    queryClient.invalidateQueries({ queryKey: ["organizations"] });

    // Also refetch the current query
    queryClient.refetchQueries({ queryKey: ["organizations", queryParams] });
  };

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-foreground">Organizations</h5>
        </div>
      </Header>
      <div className="p-6 bg-gray-50 dark:bg-background">
        <OrganizationsFilters
          filters={{ ...filters, search: searchValue }}
          onFiltersChange={handleFiltersChange}
          onOrganizationCreated={handleOrganizationCreated}
        />
        <OrganizationsTable
          organizations={currentOrganizations}
          apiOrganizations={organizationsData?.organizations || []}
          selectedOrganizations={selectedOrganizations}
          onSelectOrganization={handleSelectOrganization}
          onSelectAll={handleSelectAll}
          isLoading={isLoadingOrganizations}
          error={organizationsError}
          onOrganizationUpdated={handleOrganizationUpdated}
        />
        <OrganizationsPagination
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
        />
      </div>
    </>
  );
}
