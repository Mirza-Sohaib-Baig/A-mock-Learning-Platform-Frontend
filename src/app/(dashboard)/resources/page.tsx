"use client";

import { useState, useEffect } from "react";
import { Header } from "../_components/header";
import { ResourcesFilters } from "./_components/resources-filters";
import { ResourcesTable } from "./_components/resources-table";
import { ResourcesPagination } from "./_components/resources-pagination";
import { LoadingOverlay } from "./_components/loading-overlay";
import { ResourceFilters } from "@/types/resource";
import { PaginationInfo } from "@/types/user";
import { useResources, useResourceCategories } from "@/hooks/use-resources";
import { ResourcesQueryParams } from "@/services/resources-api";

export default function Resources() {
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

  // Convert filters to API query parameters
  const queryParams: ResourcesQueryParams = {
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: filters.search || undefined,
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
    setFilters(newFilters);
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
            <h5 className="font-semibold text-base text-black">Resources</h5>
          </div>
        </Header>
        <div className="p-6 bg-gray-50">
          <div className="bg-white rounded-lg p-6 text-center">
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
          <h5 className="font-semibold text-base text-black">Resources</h5>
        </div>
      </Header>
      <div className="p-6 bg-gray-50">
        <ResourcesFilters
          filters={filters}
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
