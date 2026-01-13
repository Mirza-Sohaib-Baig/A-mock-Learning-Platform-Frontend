"use client";

import { Header } from "@/components/header";
import { WhoamiRouteGuard } from "@/components/guards/whoami-route-guard";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useResourceCategories, useResources } from "@/hooks/use-resources";
import { ResourcesQueryParams } from "@/services/resources-api";
import { ResourceFilters } from "@/types/resource";
import { PaginationInfo } from "@/types/user";
import { useEffect, useState } from "react";
import { ResourcesFilters } from "./_components/resources-filters";
import { ResourcesPagination } from "./_components/resources-pagination";
import { ResourcesTable } from "./_components/resources-table";

function ResourcesContent() {
  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);
  
  const [filters, setFilters] = useState<ResourceFilters>({
    search: "",
  });

  const [selectedResources, setSelectedResources] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  // Convert filters to API query parameters with debounced search
  const queryParams: ResourcesQueryParams = {
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue || undefined,
  };

  // Fetch resources from API
  const { 
    data: resourcesData, 
    isLoading: isLoadingResources, 
    error: resourcesError 
  } = useResources(queryParams);

  // Fetch categories for filtering
  const { 
    data: categories, 
    isLoading: isLoadingCategories 
  } = useResourceCategories();

  // Update pagination when data changes
  useEffect(() => {
    if (resourcesData) {
      setPagination(prev => ({
        ...prev,
        totalEntries: resourcesData.total || 0,
        totalPages: Math.ceil((resourcesData.total || 0) / pagination.entriesPerPage),
      }));
    }
  }, [resourcesData, pagination.entriesPerPage]);

  // Transform API data to match existing component expectations
  const currentResources = (resourcesData?.items && Array.isArray(resourcesData.items)) 
    ? resourcesData.items.map(resource => {
        const transformedResource = {
          id: resource.resourceId,
          name: resource.title,
          relatedToCourse: resource.course?.title || "No Course",
          uploadedBy: `${resource.uploadedBy.firstName} ${resource.uploadedBy.lastName}`,
          tag: resource.category.name,
          format: resource.format,
        };
        return transformedResource;
      })
    : [];

  const handleSelectResource = (resourceId: string) => {
    setSelectedResources((prev) =>
      prev.includes(resourceId)
        ? prev.filter((id) => id !== resourceId)
        : [...prev, resourceId],
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedResources(
      selected ? currentResources.map((resource) => resource.id) : [],
    );
  };

  const handleFiltersChange = (newFilters: ResourceFilters) => {
    // Only update the search input state, not the filters that trigger API calls
    setSearchValue(newFilters.search);
    // Keep other filters (if any) in the filters state, but don't include search
    const { search, ...otherFilters } = newFilters;
    setFilters(prev => ({ ...prev, ...otherFilters }));
    // Reset to first page when filters change
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  // Handle loading and error states
  if (resourcesError) {
    return (
      <>
        <Header>
          <div>
            <h1 className="font-semibold text-base text-foreground">Resources</h1>
          </div>
        </Header>
        <div className="p-6 bg-gray-50 dark:bg-background">
          <div className="bg-white dark:bg-card rounded-lg p-6 text-center">
            <p className="text-red-600">Failed to load resources. Please try again.</p>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
        <Header>
          <div>
            <h1 className="font-semibold text-base text-foreground">Resources</h1>
          </div>
        </Header>
      <div className="p-6 bg-gray-50 dark:bg-background">
        <ResourcesFilters
          filters={{ ...filters, search: searchValue }}
          onFiltersChange={handleFiltersChange}
          categories={categories || []}
          isLoadingCategories={isLoadingCategories}
        />
        <ResourcesTable
          resources={currentResources}
          apiResources={resourcesData?.items || []}
          selectedResources={selectedResources}
          onSelectResource={handleSelectResource}
          onSelectAll={handleSelectAll}
          isLoading={isLoadingResources}
        />
        <ResourcesPagination
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
        />
      </div>
    </>
  );
}

export default function Resources() {
  return (
    <WhoamiRouteGuard
      module="Resources"
      functionName="Resource"
      action="View"
    >
      <ResourcesContent />
    </WhoamiRouteGuard>
  );
}
