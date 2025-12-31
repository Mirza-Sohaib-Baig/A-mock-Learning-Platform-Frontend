import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PaginationInfo } from "@/types/user";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "lucide-react";

interface OrganizationAdminsPaginationProps {
  pagination: PaginationInfo;
  onPaginationChange: (newPagination: Partial<PaginationInfo>) => void;
}

export function OrganizationAdminsPagination({
  pagination,
  onPaginationChange,
}: OrganizationAdminsPaginationProps) {
  const { currentPage, totalPages, totalEntries, entriesPerPage } = pagination;

  const startEntry = (currentPage - 1) * entriesPerPage + 1;
  const endEntry = Math.min(currentPage * entriesPerPage, totalEntries);

  return (
    <div className="flex items-center justify-between pt-6">
      {/* Entries per page selector */}
      <div className="flex items-center gap-2">
        <span className="text-[#333] dark:text-foreground text-xs">No. of entries</span>
        <div className="relative">
          <Select
            value={entriesPerPage.toString()}
            onValueChange={(value) =>
              onPaginationChange({
                entriesPerPage: parseInt(value),
                currentPage: 1,
              })
            }
          >
            <SelectTrigger className="h-[26px] border border-[#F5F6FB] dark:border-border bg-[#F5F5F5] dark:bg-muted text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10</SelectItem>
              <SelectItem value="20">20</SelectItem>
              <SelectItem value="50">50</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Page navigation */}
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-[#898F9B] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted disabled:opacity-50"
          onClick={() => onPaginationChange({ currentPage: 1 })}
          disabled={currentPage === 1}
        >
          <ChevronsLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-[#898F9B] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted disabled:opacity-50"
          onClick={() =>
            onPaginationChange({ currentPage: Math.max(1, currentPage - 1) })
          }
          disabled={currentPage === 1}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>

        <span className="text-[#333] dark:text-foreground text-xs px-4">
          Page {currentPage} of {totalPages}
        </span>

        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-[#898F9B] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted disabled:opacity-50"
          onClick={() =>
            onPaginationChange({
              currentPage: Math.min(totalPages, currentPage + 1),
            })
          }
          disabled={currentPage === totalPages}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-6 w-6 p-0 text-[#898F9B] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted disabled:opacity-50"
          onClick={() => onPaginationChange({ currentPage: totalPages })}
          disabled={currentPage === totalPages}
        >
          <ChevronsRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Entries info */}
      <div className="text-[#333] dark:text-foreground text-xs text-center">
        Showing {startEntry}-{endEntry} of {totalEntries} entries
      </div>
    </div>
  );
}
