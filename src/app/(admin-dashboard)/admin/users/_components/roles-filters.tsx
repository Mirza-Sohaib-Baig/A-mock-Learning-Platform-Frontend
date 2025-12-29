import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search, Download } from "lucide-react";
import { RoleFilters } from "@/types/role";
import { useRoles } from "@/hooks/use-roles";
import { useEffect, useState } from "react";

interface RolesFiltersProps {
  filters: RoleFilters;
  onFiltersChange: (filters: RoleFilters) => void;
  onExportCsv: () => void;
  isExportingCsv: boolean;
  selectedRolesCount: number;
  newRoleButton: React.ReactNode;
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

export function RolesFilters({
  filters,
  onFiltersChange,
  onExportCsv,
  isExportingCsv,
  selectedRolesCount,
  newRoleButton,
}: RolesFiltersProps) {
  const { roles: availableRoles, loading: rolesLoading, refetch: refetchRoles } = useRoles();

  // Fetch roles when component mounts
  useEffect(() => {
    refetchRoles();
  }, [refetchRoles]);
  return (
    <div className="flex items-center gap-4 mb-6">
      {/* Search */}
      <div className="relative flex-1 max-w-[234px]">
        <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
          <Search className="h-3 w-3 text-white" />
        </div>
        <Input
          placeholder="Search roles..."
          value={filters.search}
          onChange={(e) =>
            onFiltersChange({ ...filters, search: e.target.value })
          }
          className="pl-[37px] border-[#E4E4E4] dark:border-border text-[#989898] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground h-[30px]"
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
              ) : availableRoles && availableRoles.length > 0 ? (
                availableRoles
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
            <SelectItem value="true">Active</SelectItem>
            <SelectItem value="false">Inactive</SelectItem>
          </SelectContent>
        </Select>

        {/* Export Button */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={onExportCsv}
            disabled={isExportingCsv}
            className="h-8 w-8 p-0 text-[#666666] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted disabled:opacity-50"
            title={selectedRolesCount > 0 ? `Export ${selectedRolesCount} selected role(s)` : "Export all roles"}
          >
            {isExportingCsv ? (
              <div className="w-4 h-4 border-2 border-[#666666] border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
          </Button>
        </div>

        {/* New Role Button */}
        {newRoleButton}
      </div>
    </div>
  );
}
