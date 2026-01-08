"use client";

import { Header, HeaderTitle } from "@/components/header";
import { WhoamiRouteGuard } from "@/components/guards/whoami-route-guard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import {
    useLearnerFavorites,
    useLearnerResourceCategories,
    useLearnerResources,
} from "@/hooks/use-learner-resources";
import { LearnerResourcesQueryParams } from "@/services/learner-resources-api";
import React, { useState } from "react";
import { LearnerResourcesList } from "./_components/learner-resources-list";
import { LearnerResourcesPagination } from "./_components/learner-resources-pagination";
import { TabContentWrapper } from "./_components/tab-content-wrapper";

function ResourcesPageContent() {
  const [activeTab, setActiveTab] = useState("all");
  
  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 500);
  
  // New filter states
  const [typeFilter, setTypeFilter] = useState<string>("");
  const [accessLevelFilter, setAccessLevelFilter] = useState<string>("");
  
  const [filters, setFilters] = useState<LearnerResourcesQueryParams>({
    page: 1,
    limit: 12,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  // Fetch categories for filtering
  const { data: categories, isLoading: isLoadingCategories } =
    useLearnerResourceCategories();

  // Fetch data with debounced search and filters
  const {
    data: resourcesData,
    isLoading: isLoadingResources,
    error: resourcesError,
  } = useLearnerResources({ 
    ...filters, 
    search: debouncedValue || undefined,
    format: typeFilter || undefined,
    accessLevel: accessLevelFilter || undefined
  });

  const {
    data: favoritesData,
    isLoading: isLoadingFavorites,
    error: favoritesError,
  } = useLearnerFavorites({
    page: filters.page,
    limit: filters.limit,
    format: typeFilter || undefined,
    accessLevel: accessLevelFilter || undefined
  });

  // Handle filter changes
  const handleFiltersChange = (newFilters: LearnerResourcesQueryParams) => {
    // Only update the search input state, not the filters that trigger API calls
    if (newFilters.search !== undefined) {
      setSearchValue(newFilters.search);
    }
    // Keep other filters (if any) in the filters state, but don't include search
    const { search, ...otherFilters } = newFilters;
    setFilters(prev => ({ ...prev, ...otherFilters }));
  };

  // Handle pagination changes
  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  // Handle category filter change
  const handleCategoryChange = (categoryId: string) => {
    setFilters((prev) => ({
      ...prev,
      categoryId: categoryId || undefined,
      page: 1, // Reset to first page when filter changes
    }));
  };

  // Get current data based on active tab
  const getCurrentData = () => {
    if (activeTab === "favorites") {
      return {
        data: favoritesData,
        isLoading: isLoadingFavorites,
        error: favoritesError,
      };
    }
    return {
      data: resourcesData,
      isLoading: isLoadingResources,
      error: resourcesError,
    };
  };

  // Handle API errors gracefully
  const handleApiError = (error: any) => {
    if (error?.response?.status === 404) {
      return {
        message:
          "API endpoint not found. Please check if the backend is running.",
        type: "warning",
      };
    }
    if (error?.response?.status === 401) {
      return {
        message: "Authentication required. Please log in again.",
        type: "error",
      };
    }
    if (error?.response?.status >= 500) {
      return {
        message: "Server error. Please try again later.",
        type: "error",
      };
    }
    return {
      message:
        error?.response?.data?.message ||
        "An error occurred while fetching data.",
      type: "error",
    };
  };

  const currentData = getCurrentData();

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Resources</HeaderTitle>
      </Header>

      <div className="flex flex-col gap-6 px-8 pt-5">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full h-11 rounded-sm justify-start">
            <TabsTrigger value="all" className="h-9 flex-initial rounded px-4">
              All Resources
            </TabsTrigger>
            <TabsTrigger
              value="favorites"
              className="h-9 flex-initial rounded px-4"
            >
              Favorites
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <TabContentWrapper
              categories={categories}
              selectedCategory={filters.categoryId}
              onCategoryChange={handleCategoryChange}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              selectedType={typeFilter}
              onTypeChange={setTypeFilter}
              selectedAccessLevel={accessLevelFilter}
              onAccessLevelChange={setAccessLevelFilter}
            >
              <div className="space-y-6">
                {/* Resources List */}
                <LearnerResourcesList
                  resources={currentData.data?.items || []}
                  isLoading={currentData.isLoading}
                  error={currentData.error}
                />

                {/* Pagination */}
                {currentData.data && (
                  <LearnerResourcesPagination
                    currentPage={currentData.data.page}
                    totalPages={currentData.data.totalPages}
                    totalItems={currentData.data.total}
                    itemsPerPage={currentData.data.limit}
                    onPageChange={handlePageChange}
                  />
                )}
              </div>
            </TabContentWrapper>
          </TabsContent>

          <TabsContent value="favorites">
            <TabContentWrapper
              categories={categories}
              selectedCategory={filters.categoryId}
              onCategoryChange={handleCategoryChange}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              selectedType={typeFilter}
              onTypeChange={setTypeFilter}
              selectedAccessLevel={accessLevelFilter}
              onAccessLevelChange={setAccessLevelFilter}
            >
              <div className="space-y-6">
                {/* Favorites List */}
                <LearnerResourcesList
                  resources={currentData.data?.items || []}
                  isLoading={currentData.isLoading}
                  error={currentData.error}
                />

                {/* Pagination for Favorites */}
                {currentData.data && (
                  <LearnerResourcesPagination
                    currentPage={currentData.data.page}
                    totalPages={currentData.data.totalPages}
                    totalItems={currentData.data.total}
                    itemsPerPage={currentData.data.limit}
                    onPageChange={handlePageChange}
                  />
                )}
              </div>
            </TabContentWrapper>
          </TabsContent>
        </Tabs>
      </div>
    </React.Fragment>
  );
}

export default function ResourcesPage() {
  return (
    <WhoamiRouteGuard
      module="Resources"
      functionName="Resource"
      action="View"
    >
      <ResourcesPageContent />
    </WhoamiRouteGuard>
  );
}
