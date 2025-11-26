"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { LearnerResource } from "@/services/learner-resources-api";
import { AlertCircle, BookOpen } from "lucide-react";
import { LearnerResourceCard } from "./learner-resource-card";

// Handle API errors gracefully
const handleApiError = (error: any) => {
  if (error?.response?.status === 404) {
    return {
      message: "API endpoint not found. Please check if the backend is running.",
      type: "warning"
    };
  }
  if (error?.response?.status === 401) {
    return {
      message: "Authentication required. Please log in again.",
      type: "error"
    };
  }
  if (error?.response?.status >= 500) {
    return {
      message: "Server error. Please try again later.",
      type: "error"
    };
  }
  return {
    message: error?.response?.data?.message || "An error occurred while fetching data.",
    type: "error"
  };
};

interface LearnerResourcesListProps {
  resources: LearnerResource[];
  isLoading: boolean;
  error: any;
  className?: string;
}

export function LearnerResourcesList({
  resources,
  isLoading,
  error,
  className = "",
}: LearnerResourcesListProps) {
  if (isLoading) {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}>
        {Array.from({ length: 6 }).map((_, index) => (
          <ResourceCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    const errorInfo = handleApiError(error);
    return (
      <div className={`flex flex-col items-center justify-center py-12 ${className}`}>
        <AlertCircle className={`h-12 w-12 mb-4 ${errorInfo.type === 'warning' ? 'text-yellow-500' : 'text-red-500'}`} />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          {errorInfo.type === 'warning' ? 'API Not Available' : 'Error Loading Resources'}
        </h3>
        <p className="text-gray-600 text-center max-w-md">
          {errorInfo.message}
        </p>
        {errorInfo.type === 'warning' && (
          <p className="text-sm text-gray-500 mt-2">
            The backend API is not running or the endpoint is not implemented yet.
          </p>
        )}
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <div className={`flex flex-col items-center justify-center py-12 ${className}`}>
        <BookOpen className="h-12 w-12 text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Resources Found</h3>
        <p className="text-gray-600 text-center max-w-md">
          No resources match your current filters. Try adjusting your search criteria or browse all resources.
        </p>
      </div>
    );
  }

  return (
    <div className={`grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-3 ${className}`}>
      {resources.map((resource) => (
        <LearnerResourceCard
          key={resource.resourceId}
          resource={resource}
        />
      ))}
    </div>
  );
}

// Skeleton component for loading state
function ResourceCardSkeleton() {
  return (
    <div className="border border-gray-200 rounded-lg p-4 space-y-3">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div className="flex-1 space-y-2">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
        <Skeleton className="h-8 w-8 rounded-full" />
      </div>

      {/* Content */}
      <div className="space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-2/3" />
      </div>

      {/* Course Info */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-3 w-1/3" />
      </div>

      {/* Category */}
      <Skeleton className="h-5 w-20 rounded-full" />

      {/* Uploader Info */}
      <div className="flex items-center gap-2">
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-3 w-1/4" />
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-3 w-3" />
        <Skeleton className="h-3 w-1/5" />
      </div>

      {/* Statistics and Actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Skeleton className="h-3 w-8" />
          <Skeleton className="h-3 w-8" />
        </div>
        <div className="flex items-center gap-1">
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-16" />
          <Skeleton className="h-8 w-16" />
        </div>
      </div>
    </div>
  );
} 