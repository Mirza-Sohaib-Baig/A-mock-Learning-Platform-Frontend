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
import { PaginationInfo } from "@/types/user";

interface InstructorCoursesPaginationProps {
  pagination: PaginationInfo;
  onPaginationChange: (pagination: Partial<PaginationInfo>) => void;
}

export function InstructorCoursesPagination({
  pagination,
  onPaginationChange,
}: InstructorCoursesPaginationProps) {
  const startEntry =
    (pagination.currentPage - 1) * pagination.entriesPerPage + 1;
  const endEntry = Math.min(
    pagination.currentPage * pagination.entriesPerPage,
    pagination.totalEntries
  );

  return (
    <div className="flex items-center justify-between py-4">
      {/* Entries per page selector */}
      <div className="flex items-center gap-2">
        <span className="text-xs text-foreground">No. of entries</span>
        <Select
          value={pagination.entriesPerPage.toString()}
          onValueChange={(value) =>
            onPaginationChange({ entriesPerPage: parseInt(value) })
          }
        >
          <SelectTrigger className="h-[26px] bg-muted border-border text-xs">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="25">25</SelectItem>
            <SelectItem value="50">50</SelectItem>
            <SelectItem value="100">100</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Page navigation */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onPaginationChange({ currentPage: 1 })}
            disabled={pagination.currentPage === 1}
            className="h-[18px] w-5 p-0"
          >
            <ChevronsLeft className="h-3 w-3 text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onPaginationChange({
                currentPage: Math.max(1, pagination.currentPage - 1),
              })
            }
            disabled={pagination.currentPage === 1}
            className="h-[18px] w-5 p-0"
          >
            <ChevronLeft className="h-3 w-3 text-muted-foreground" />
          </Button>
        </div>

        <span className="text-xs text-foreground px-4">
          Page {pagination.currentPage} of {pagination.totalPages}
        </span>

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
            disabled={pagination.currentPage === pagination.totalPages}
            className="h-[18px] w-5 p-0"
          >
            <ChevronRight className="h-3 w-3 text-transparent bg-gradient-to-r from-[#155BE9] to-[#BD23EF] bg-clip-text" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onPaginationChange({ currentPage: pagination.totalPages })
            }
            disabled={pagination.currentPage === pagination.totalPages}
            className="h-[18px] w-5 p-0"
          >
            <ChevronsRight className="h-3 w-3 text-transparent bg-gradient-to-r from-[#155BE9] to-[#BD23EF] bg-clip-text" />
          </Button>
        </div>
      </div>

      {/* Entries count */}
      <div className="text-xs text-foreground">
        Showing {startEntry}-{endEntry} of {pagination.totalEntries} entries
      </div>
    </div>
  );
}
