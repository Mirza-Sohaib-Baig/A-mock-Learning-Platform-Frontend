import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useRoles } from "@/hooks/use-roles";
import { UserFilters } from "@/types/user";
import { Download, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { AdvanceFilter } from "./advance-filter";

interface UsersFiltersProps {
  filters: UserFilters;
  onFiltersChange: (filters: UserFilters) => void;
  onAdvancedFiltersApply?: (filters: {
    name?: string;
    role?: string;
    joinDateFrom?: string;
    joinDateTo?: string;
    organizationId?: string;
    phoneNumber?: string;
    employmentStatus?: string;
    status?: string;
  }) => void;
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

export function UsersFilters({
  filters,
  onFiltersChange,
  onAdvancedFiltersApply,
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
          className="pl-[37px] border-[#E4E4E4] dark:border-border text-black dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground h-[30px]"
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
            <SelectTrigger className="w-[165px] h-[30px] bg-[#FAFAFA] dark:bg-muted border-[#EEEEEE] dark:border-border text-[#666666] dark:text-foreground">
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



        {/* Filter & Export Buttons */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0 text-[#666666] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted relative"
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
          <AdvanceFilter 
            onFiltersApply={onAdvancedFiltersApply}
            initialFilters={{
              role: filters.role !== "all" ? filters.role : "all",
              joinDateFrom: filters.joinDateFrom || "",
              joinDateTo: filters.joinDateTo || "",
              organizationId: filters.organizationId || "all",
              phoneNumber: filters.phoneNumber || "",
              employmentStatus: filters.employmentStatus || "all",
              status: filters.status && filters.status !== "all" ? filters.status : "all",
            }}
          />
        </div>

        {/* New User Button */}
        {newUserButton}
      </div>
    </div>
  );
}
