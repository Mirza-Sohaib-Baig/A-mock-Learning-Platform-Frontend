import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { OrganizationAdminFilters } from "@/types/organization-admin";
import { Download, Filter, Search } from "lucide-react";
import { CreateOrganizationAdminDialog } from "./create-organization-admin-dialog";

interface OrganizationAdminsFiltersProps {
  filters: OrganizationAdminFilters;
  onFiltersChange: (filters: OrganizationAdminFilters) => void;
  onAdminCreated?: () => void;
}

export function OrganizationAdminsFilters({
  filters,
  onFiltersChange,
  onAdminCreated,
}: OrganizationAdminsFiltersProps) {
  return (
    <div className="flex items-center gap-4 mb-6">
      <div className="relative flex-1 max-w-[234px]">
        <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 rounded-sm flex items-center justify-center">
          <Search className="h-3 w-3 text-[#666666]" />
        </div>
        <Input
          placeholder="Search Admins..."
          value={filters.search}
          onChange={(e) =>
            onFiltersChange({ ...filters, search: e.target.value })
          }
          className="pl-[37px] border-[#E4E4E4] text-black placeholder:text-[#989898] h-[30px]"
        />
      </div>

      <div className="flex items-center gap-4 ml-auto">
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

        <CreateOrganizationAdminDialog onAdminCreated={onAdminCreated} />
      </div>
    </div>
  );
}
