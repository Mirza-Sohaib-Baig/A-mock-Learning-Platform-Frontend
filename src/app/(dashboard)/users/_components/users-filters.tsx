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
import { UserFilters } from "@/types/user";
import { AdvanceFilter } from "./advance-filter";
import { useRoles } from "@/hooks/use-roles";
import { useEffect, useState } from "react";

interface UsersFiltersProps {
  filters: UserFilters;
  onFiltersChange: (filters: UserFilters) => void;
  newUserButton: React.ReactNode;
  onExportCsv?: () => void;
  isExportingCsv?: boolean;
  selectedUsersCount?: number;
}

// Client-side only wrapper to prevent hydration issues
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <>{children}</>;
}

// Client-side only wrapper to prevent hydration issues
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <>{children}</>;
}

export function UsersFilters({
  filters,
  onFiltersChange,
  newUserButton,
  onExportCsv,
  isExportingCsv = false,
  selectedUsersCount = 0,
}: UsersFiltersProps) {
  const { roles, loading: rolesLoading, refetch: refetchRoles } = useRoles();

  // Fetch roles when component mounts
  useEffect(() => {
    refetchRoles();
  }, [refetchRoles]);

  // Debug logging
  useEffect(() => {
    console.log("UsersFilters - roles:", roles);
    console.log("UsersFilters - rolesLoading:", rolesLoading);
  }, [roles, rolesLoading]);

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
        <ClientOnly>
          <Select
            value={filters.role}
            onValueChange={(value) =>
              onFiltersChange({ ...filters, role: value })
            }
          >
            <SelectTrigger className="w-[165px] h-[30px] bg-[#FAFAFA] border-[#EEEEEE] text-[#666666]">
              <SelectValue placeholder={rolesLoading ? "Loading roles..." : "Role"} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              {rolesLoading ? (
                <SelectItem value="loading" disabled>
                  Loading roles...
                </SelectItem>
              ) : roles && roles.length > 0 ? (
                roles
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((role) => (
                    <SelectItem key={role.id} value={role.name}>
                      {role.name}
                    </SelectItem>
                  ))
              ) : (
                <SelectItem value="no-roles" disabled>
                  No roles available
                </SelectItem>
              )}
            </SelectContent>
          </Select>
        </ClientOnly>

        {/* Department Filter */}
        <Select
          value={filters.department}
          onValueChange={(value) =>
            onFiltersChange({ ...filters, department: value })
          }
        >
          <SelectTrigger className="w-[165px] h-[30px] bg-[#FAFAFA] border-[#EEEEEE] text-[#666666]">
            <SelectValue placeholder="Department" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Departments</SelectItem>
            <SelectItem value="Marketing">Marketing</SelectItem>
            <SelectItem value="Engineering">Engineering</SelectItem>
            <SelectItem value="Sales">Sales</SelectItem>
            <SelectItem value="HR">HR</SelectItem>
            <SelectItem value="Finance">Finance</SelectItem>
          </SelectContent>
        </Select>

        {/* Filter & Export Buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-[#666666] hover:bg-gray-100 relative"
            onClick={onExportCsv}
            disabled={isExportingCsv}
            title={
              selectedUsersCount > 0 
                ? `Export ${selectedUsersCount} selected user${selectedUsersCount > 1 ? 's' : ''} to CSV`
                : "Export all users to CSV"
            }
          >
            {isExportingCsv ? (
              <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
          </Button>
          <AdvanceFilter />
        </div>

        {/* New User Button */}
        {newUserButton}
      </div>
    </div>
  );
}
