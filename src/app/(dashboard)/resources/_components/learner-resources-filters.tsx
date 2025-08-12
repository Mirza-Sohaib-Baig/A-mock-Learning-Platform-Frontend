"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LearnerResourcesQueryParams, ResourceFormat } from "@/services/learner-resources-api";
import { Search, X } from "lucide-react";
import React from "react";

interface LearnerResourcesFiltersProps {
  filters: LearnerResourcesQueryParams;
  onFiltersChange: (filters: LearnerResourcesQueryParams) => void;
  formats?: ResourceFormat[];
  categories?: Array<{ categoryId: string; name: string }>;
  isLoadingFormats?: boolean;
  isLoadingCategories?: boolean;
  className?: string;
}

export function LearnerResourcesFilters({
  filters,
  onFiltersChange,
  formats = [],
  categories = [],
  isLoadingFormats = false,
  isLoadingCategories = false,
  className = "",
}: LearnerResourcesFiltersProps) {
  const handleFilterChange = (key: keyof LearnerResourcesQueryParams, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value,
      page: 1, // Reset to first page when filters change
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      page: 1,
      limit: filters.limit,
    });
  };

  const hasActiveFilters = filters.search || filters.categoryId || filters.format || filters.courseId;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Search Bar */}
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4">
          <Search className="h-4 w-4 text-gray-400" />
        </div>
        <Input
          placeholder="Search resources by title or content..."
          value={filters.search || ""}
          onChange={(e) => handleFilterChange("search", e.target.value)}
          className="pl-10 pr-4"
        />
      </div>

      {/* Filter Row */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Category Filter */}
        <div className="flex-1 min-w-[200px]">
                     <Select
             value={filters.categoryId || "all"}
             onValueChange={(value) => handleFilterChange("categoryId", value === "all" ? undefined : value)}
             disabled={isLoadingCategories}
           >
            <SelectTrigger>
              <SelectValue placeholder="All Categories" />
            </SelectTrigger>
                         <SelectContent>
               <SelectItem value="all">All Categories</SelectItem>
               {categories.map((category) => (
                 <SelectItem key={category.categoryId} value={category.categoryId}>
                   {category.name}
                 </SelectItem>
               ))}
             </SelectContent>
          </Select>
        </div>

        {/* Format Filter */}
        <div className="flex-1 min-w-[200px]">
                     <Select
             value={filters.format || "all"}
             onValueChange={(value) => handleFilterChange("format", value === "all" ? undefined : value)}
             disabled={isLoadingFormats}
           >
            <SelectTrigger>
              <SelectValue placeholder="All Formats" />
            </SelectTrigger>
                         <SelectContent>
               <SelectItem value="all">All Formats</SelectItem>
               {formats.map((format) => (
                 <SelectItem key={format.value} value={format.value}>
                   {format.label}
                 </SelectItem>
               ))}
             </SelectContent>
          </Select>
        </div>

        {/* Sort By */}
        <div className="flex-1 min-w-[200px]">
          <Select
            value={filters.sortBy || "createdAt"}
            onValueChange={(value) => handleFilterChange("sortBy", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="createdAt">Date Created</SelectItem>
              <SelectItem value="title">Title</SelectItem>
              <SelectItem value="downloadCount">Downloads</SelectItem>
              <SelectItem value="viewCount">Views</SelectItem>
              <SelectItem value="popularity">Popularity</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Sort Order */}
        <div className="flex-1 min-w-[150px]">
          <Select
            value={filters.sortOrder || "desc"}
            onValueChange={(value) => handleFilterChange("sortOrder", value)}
          >
            <SelectTrigger>
              <SelectValue placeholder="Sort order" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="desc">Newest First</SelectItem>
              <SelectItem value="asc">Oldest First</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Clear Filters Button */}
        {hasActiveFilters && (
          <Button
            variant="outline"
            size="sm"
            onClick={clearFilters}
            className="flex items-center gap-2"
          >
            <X className="h-4 w-4" />
            Clear Filters
          </Button>
        )}
      </div>

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">Active filters:</span>
          
          {filters.search && (
            <Badge variant="secondary" className="text-xs">
              Search: "{filters.search}"
              <button
                onClick={() => handleFilterChange("search", undefined)}
                className="ml-1 hover:text-red-500"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          
          {filters.categoryId && (
            <Badge variant="secondary" className="text-xs">
              Category: {categories.find(c => c.categoryId === filters.categoryId)?.name}
              <button
                onClick={() => handleFilterChange("categoryId", undefined)}
                className="ml-1 hover:text-red-500"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
          
          {filters.format && (
            <Badge variant="secondary" className="text-xs">
              Format: {formats.find(f => f.value === filters.format)?.label}
              <button
                onClick={() => handleFilterChange("format", undefined)}
                className="ml-1 hover:text-red-500"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}

// Badge component for active filters
function Badge({ variant, className, children }: { variant: string; className: string; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800 ${className}`}>
      {children}
    </span>
  );
} 