import { Button } from "@/components/ui/button";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
} from "lucide-react";

interface CoursePaginationProps {
  pagination: {
    currentPage: number;
    totalPages: number;
    totalEntries: number;
    entriesPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
  onPaginationChange: (pagination: {
    currentPage?: number;
    entriesPerPage?: number;
  }) => void;
  isLoading?: boolean;
}

export function CoursePagination({
  pagination,
  onPaginationChange,
  isLoading = false,
}: CoursePaginationProps) {
  const startEntry =
    (pagination.currentPage - 1) * pagination.entriesPerPage + 1;
  const endEntry = Math.min(
    pagination.currentPage * pagination.entriesPerPage,
    pagination.totalEntries
  );

  // Don't show pagination if there are no entries or only one page
  if (pagination.totalEntries === 0 || pagination.totalPages <= 1) {
    return null;
  }

  return (
    <div className="flex items-center justify-between py-6 px-4 bg-white border-t border-gray-100">
      {/* Entries per page selector */}
      <div className="flex items-center gap-3">
        <span className="text-sm text-gray-600">Show</span>
        <Select
          value={pagination.entriesPerPage.toString()}
          onValueChange={(value) =>
            onPaginationChange({ 
              entriesPerPage: parseInt(value),
              currentPage: 1 // Reset to first page when changing page size
            })
          }
          disabled={isLoading}
        >
          <SelectTrigger className="h-8 w-16 bg-white border-gray-300 text-sm">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="12">12</SelectItem>
            <SelectItem value="24">24</SelectItem>
            <SelectItem value="48">48</SelectItem>
            <SelectItem value="96">96</SelectItem>
          </SelectContent>
        </Select>
        <span className="text-sm text-gray-600">courses per page</span>
      </div>

      {/* Page navigation */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPaginationChange({ currentPage: 1 })}
            disabled={pagination.currentPage === 1 || isLoading}
            className="h-8 w-8 p-0 hover:bg-gray-100"
            title="First page"
          >
            <ChevronsLeft className="h-4 w-4 text-gray-500" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onPaginationChange({
                currentPage: Math.max(1, pagination.currentPage - 1),
              })
            }
            disabled={!pagination.hasPrevPage || isLoading}
            className="h-8 w-8 p-0 hover:bg-gray-100"
            title="Previous page"
          >
            <ChevronLeft className="h-4 w-4 text-gray-500" />
          </Button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Page</span>
          <span className="text-sm font-medium text-gray-900">
            {pagination.currentPage}
          </span>
          <span className="text-sm text-gray-600">of</span>
          <span className="text-sm font-medium text-gray-900">
            {pagination.totalPages}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onPaginationChange({
                currentPage: Math.min(
                  pagination.totalPages,
                  pagination.currentPage + 1
                ),
              })
            }
            disabled={!pagination.hasNextPage || isLoading}
            className="h-8 w-8 p-0 hover:bg-gray-100"
            title="Next page"
          >
            <ChevronRight className="h-4 w-4 text-blue-600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onPaginationChange({ currentPage: pagination.totalPages })
            }
            disabled={pagination.currentPage === pagination.totalPages || isLoading}
            className="h-8 w-8 p-0 hover:bg-gray-100"
            title="Last page"
          >
            <ChevronsRight className="h-4 w-4 text-blue-600" />
          </Button>
        </div>
      </div>

      {/* Entries count */}
      <div className="text-sm text-gray-600">
        Showing {startEntry}-{endEntry} of {pagination.totalEntries} courses
      </div>
    </div>
  );
}
