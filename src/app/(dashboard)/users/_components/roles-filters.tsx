import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Filter, Download } from "lucide-react";
import { RoleFilters } from "@/types/role";

interface RolesFiltersProps {
  filters: RoleFilters;
  onFiltersChange: (filters: RoleFilters) => void;
  newRoleButton: React.ReactNode;
}

export function RolesFilters({
  filters,
  onFiltersChange,
  newRoleButton,
}: RolesFiltersProps) {
  return (
    <div className="flex items-center gap-4 mb-6">
      {/* Search */}
      <div className="relative flex-1 max-w-[234px]">
        <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
          <Search className="h-3 w-3 text-white" />
        </div>
        <Input
          placeholder="Search users..."
          value={filters.search}
          onChange={(e) =>
            onFiltersChange({ ...filters, search: e.target.value })
          }
          className="pl-[37px] border-[#E4E4E4] text-[#989898] placeholder:text-[#989898] h-[30px]"
        />
      </div>

      <div className="flex items-center gap-4 ml-auto">
        {/* Role Filter */}
        <Select
          value={filters.role}
          onValueChange={(value) =>
            onFiltersChange({ ...filters, role: value })
          }
        >
          <SelectTrigger className="w-[165px] h-[30px] bg-[#FAFAFA] border-[#EEEEEE] text-[#666666]">
            <SelectValue placeholder="Role" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="Admin">Admin</SelectItem>
            <SelectItem value="Instructor">Instructor</SelectItem>
            <SelectItem value="Manager">Manager</SelectItem>
            <SelectItem value="Learner">Learner</SelectItem>
          </SelectContent>
        </Select>

        {/* Status Filter */}
        <Select
          value={filters.status}
          onValueChange={(value) =>
            onFiltersChange({ ...filters, status: value })
          }
        >
          <SelectTrigger className="w-[165px] h-[30px] bg-[#FAFAFA] border-[#EEEEEE] text-[#666666]">
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Active">Active</SelectItem>
            <SelectItem value="Inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>

        {/* Filter & Export Buttons */}
        <div className="flex items-center gap-1">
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

        {/* New Role Button */}
        {newRoleButton}
      </div>
    </div>
  );
}
