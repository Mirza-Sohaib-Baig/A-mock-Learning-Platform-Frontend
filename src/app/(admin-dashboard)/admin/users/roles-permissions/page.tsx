"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "@/components/header";
import { RolesFilters } from "../_components/roles-filters";
import { RolesTable } from "../_components/roles-table";
import { RolesPagination } from "../_components/roles-pagination";
import Link from "next/link";

import { RoleFilters, PaginationInfo } from "@/types/role";
import { useRoles } from "@/hooks/use-roles";
import { usePermission } from "@/hooks/use-permission";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

export default function RolesPermissions() {
  const { whoamiUser, isLoading: isAuthLoading } = useAuth();
  const { selectedRoleId } = useSidebar();

  // Check permissions for Users.Roles module
  const { canCreate } = usePermission("Users", "Roles");

  // Check List permission for Users.Roles
  const canList = hasWhoamiPermission(whoamiUser, "Users", "Roles", "List", selectedRoleId);

  // Show loading while auth is loading or user data is not available
  const isPermissionLoading = isAuthLoading || !whoamiUser;
  
  const [filters, setFilters] = useState<RoleFilters>({
    search: "",
    role: "all",
    status: "all",
  });

  const [selectedRoles, setSelectedRoles] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  const { roles, loading, total, totalPages, deleteRole, exportRolesCsv, isDeleting, isExportingCsv } = useRoles({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: filters.search || undefined,
    status: filters.status === "all" ? undefined : filters.status,
    name: filters.role === "all" ? undefined : filters.role,
  });

  // Update pagination when data changes
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      totalEntries: total,
      totalPages: totalPages,
    }));
  }, [total, totalPages]);

  // Apply client-side pagination since API doesn't return pagination info
  const startIndex = (pagination.currentPage - 1) * pagination.entriesPerPage;
  const endIndex = startIndex + pagination.entriesPerPage;
  const paginatedRoles = roles.slice(startIndex, endIndex);

  const handleFiltersChange = (newFilters: RoleFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  const handleSelectRole = (roleId: string) => {
    setSelectedRoles((prev) => {
      const newSelection = prev.includes(roleId)
        ? prev.filter((id) => id !== roleId)
        : [...prev, roleId];
      return newSelection;
    });
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedRoles(selected ? roles.map((role) => role.id) : []);
  };

  const handleExportCsv = () => {
    if (selectedRoles.length > 0) {
      // Export selected roles
      exportRolesCsv({ roleIds: selectedRoles });
    } else {
      // Export all roles
      exportRolesCsv({ exportAll: "all" });
    }
  };

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-foreground">
            Roles & Permissions
          </h5>
        </div>
      </Header>
      <div className="p-6 bg-gray-50 dark:bg-background">
        <RolesFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          onExportCsv={handleExportCsv}
          isExportingCsv={isExportingCsv}
          selectedRolesCount={selectedRoles.length}
          newRoleButton={
            canCreate ? (
              <Link href="/admin/users/new-role">
                <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white h-8 px-4 text-xs">
                  New Role
                </Button>
              </Link>
            ) : null
          }
        />
        {isPermissionLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">Loading roles...</div>
          </div>
        ) : !canList ? (
          <div className="flex flex-col items-center justify-center py-12">
            <div className="text-center max-w-md">
              <div className="text-4xl mb-4">🚫</div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-foreground mb-2">
                List not accessible
              </h3>
              <p className="text-sm text-gray-500 dark:text-muted-foreground">
                You do not have the required permissions to view this data.
              </p>
            </div>
          </div>
        ) : loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">Loading roles...</div>
          </div>
        ) : roles.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">No roles found</div>
          </div>
        ) : (
          <>
            <RolesTable 
              roles={paginatedRoles} 
              selectedRoles={selectedRoles}
              onSelectRole={handleSelectRole}
              onSelectAll={handleSelectAll}
            />
            <RolesPagination
              pagination={pagination}
              onPaginationChange={handlePaginationChange}
            />
          </>
        )}
      </div>
    </>
  );
}
