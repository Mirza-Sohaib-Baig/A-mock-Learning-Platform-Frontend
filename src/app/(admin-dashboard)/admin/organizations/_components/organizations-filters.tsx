import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OrganizationFilters } from "@/types/organization";
import { Download, Filter, Search } from "lucide-react";
import { CreateOrganizationDialog } from "./create-organization-dialog";

interface OrganizationsFiltersProps {
  filters: OrganizationFilters;
  onFiltersChange: (filters: OrganizationFilters) => void;
  onOrganizationCreated?: () => void;
}

export function OrganizationsFilters({
  filters,
  onFiltersChange,
  onOrganizationCreated,
}: OrganizationsFiltersProps) {
  return (
    <div className="flex items-center gap-4 mb-6">
      {/* Search */}
      <div className="relative flex-1 max-w-[234px]">
        <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
          <Search className="h-3 w-3 text-white" />
        </div>
        <Input
          placeholder="Search Organizations..."
          value={filters.search}
          onChange={(e) =>
            onFiltersChange({ ...filters, search: e.target.value })
          }
          className="pl-[37px] border-[#E4E4E4] dark:border-border text-black dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground h-[30px]"
        />
      </div>

      <div className="flex items-center gap-4 ml-auto">
        {/* Filter & Export Buttons */}
        <div className="flex items-center gap-1 hidden">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-[#666666] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted"
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-[#666666] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* Create Organization Dialog */}
        <CreateOrganizationDialog
          onOrganizationCreated={onOrganizationCreated}
        />
      </div>
    </div>
  );
}
