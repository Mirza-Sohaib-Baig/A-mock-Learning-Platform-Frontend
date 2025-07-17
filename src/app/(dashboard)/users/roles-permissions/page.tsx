"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "../../_components/header";
import { RolesFilters } from "../_components/roles-filters";
import { RolesTable } from "../_components/roles-table";
import { RolesPagination } from "../_components/roles-pagination";
import Link from "next/link";

import { mockRoles } from "../_components/mock-roles";
import { RoleFilters, PaginationInfo } from "@/types/role";

export default function RolesPermissions() {
  const [filters, setFilters] = useState<RoleFilters>({
    search: "",
    role: "all",
    status: "all",
  });

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 30,
    totalEntries: 300,
    entriesPerPage: 10,
  });

  // For now, show first 10 roles from mock data - this would be replaced with server data
  const currentRoles = mockRoles.slice(0, pagination.entriesPerPage);

  const handleFiltersChange = (newFilters: RoleFilters) => {
    setFilters(newFilters);
    // TODO: Make API call to fetch filtered roles
    // Reset to first page when filters change
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
    // TODO: Make API call to fetch roles for the new page/page size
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
        <RolesTable roles={currentRoles} />
        <RolesPagination
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
        />
      </div>
    </>
  );
}
