"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "../../_components/header";
import { RolesFilters } from "../_components/roles-filters";
import { RolesTable } from "../_components/roles-table";
import { RolesPagination } from "../_components/roles-pagination";
import Link from "next/link";

import { RoleFilters, PaginationInfo } from "@/types/role";
import { useRoles } from "@/hooks/use-roles";

export default function RolesPermissions() {
  const [filters, setFilters] = useState<RoleFilters>({
    search: "",
    role: "all",
    status: "all",
  });

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  const { roles, loading, total, totalPages, deleteRole, isDeleting } = useRoles({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: filters.search || undefined,
    status: filters.status === "all" ? undefined : filters.status,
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

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">
            Roles & Permissions
          </h5>
        </div>
      </Header>
      <div className="p-6 bg-gray-50">
        <RolesFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          newRoleButton={
            <Link href="/users/new-role">
              <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white h-8 px-4 text-xs">
                New Role
              </Button>
            </Link>
          }
        />
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading roles...</div>
          </div>
        ) : roles.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">No roles found</div>
          </div>
        ) : (
          <>
            <RolesTable roles={paginatedRoles} />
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
