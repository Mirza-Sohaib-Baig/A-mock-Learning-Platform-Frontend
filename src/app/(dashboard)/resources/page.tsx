"use client";

import { useState } from "react";
import { Header } from "../_components/header";
import { ResourcesFilters } from "./_components/resources-filters";
import { ResourcesTable } from "./_components/resources-table";
import { ResourcesPagination } from "./_components/resources-pagination";
import { mockResources } from "./_components/mock-resources";
import { ResourceFilters } from "@/types/resource";
import { PaginationInfo } from "@/types/user";

export default function Resources() {
  const [filters, setFilters] = useState<ResourceFilters>({
    search: "",
  });

  const [selectedResources, setSelectedResources] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 30,
    totalEntries: 300,
    entriesPerPage: 10,
  });

  // For now, show first 10 resources from mock data - this would be replaced with server data
  const currentResources = mockResources.slice(0, pagination.entriesPerPage);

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
    // TODO: Make API call to fetch filtered resources
    // Reset to first page when filters change
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
    // TODO: Make API call to fetch resources for the new page/page size
  };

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
        />
        <ResourcesTable
          resources={currentResources}
          selectedResources={selectedResources}
          onSelectResource={handleSelectResource}
          onSelectAll={handleSelectAll}
        />
        <ResourcesPagination
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
        />
      </div>
    </>
  );
}
