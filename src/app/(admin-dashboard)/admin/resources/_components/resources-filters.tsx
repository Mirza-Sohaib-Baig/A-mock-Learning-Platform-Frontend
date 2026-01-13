import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Category } from "@/services/resources-api";
import { ResourceFilters } from "@/types/resource";
import { Download, Filter, Search } from "lucide-react";
import Link from "next/link";
import { usePermission } from "@/hooks/use-permission";

interface ResourcesFiltersProps {
  filters: ResourceFilters;
  onFiltersChange: (filters: ResourceFilters) => void;
  categories?: Category[];
  isLoadingCategories?: boolean;
}

export function ResourcesFilters({
  filters,
  onFiltersChange,
  categories = [],
  isLoadingCategories = false,
}: ResourcesFiltersProps) {
  const { canCreate } = usePermission("Resources", "Resource");

  return (
    <div className="flex items-center gap-4 mb-6">
      {/* Search */}
      <div className="relative flex-1 max-w-[234px]">
        <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
          <Search className="h-3 w-3 text-white" />
        </div>
        <Input
          placeholder="Search Resources..."
          value={filters.search}
          onChange={(e) =>
            onFiltersChange({ ...filters, search: e.target.value })
          }
          className="pl-[37px] border-[#E4E4E4] dark:border-border text-black dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground h-[30px] dark:bg-input"
        />
      </div>

      <div className="flex items-center gap-4 ml-auto">
        {/* Filter & Export Buttons */}
        <div className="flex items-center gap-1 hidden">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-[#666666] hover:bg-gray-100"
          >
            <Download className="h-4 w-4" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-[#666666] hover:bg-gray-100"
          >
            <Filter className="h-4 w-4" />
          </Button>
        </div>

        {/* Add Resource Button */}
        {canCreate && (
          <Link href="/admin/resources/create-resource">
            <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white text-xs font-medium h-8 px-6">
              Add Resource
            </Button>
          </Link>
        )}
      </div>
    </div>
  );
}
