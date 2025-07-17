"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "../_components/header";
import { UsersFilters } from "./_components/users-filters";
import { UsersTable } from "./_components/users-table";
import { UsersPagination } from "./_components/users-pagination";
import { CreateNewUser } from "./_components/create-new-user";
import { mockUsers } from "./_components/mock-data";
import { UserFilters, PaginationInfo } from "@/types/user";

export default function Users() {
  const [filters, setFilters] = useState<UserFilters>({
    search: "",
    role: "all",
    domain: "all",
  });

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 30,
    totalEntries: 300,
    entriesPerPage: 10,
  });

  // For now, show first 10 users from mock data - this would be replaced with server data
  const currentUsers = mockUsers.slice(0, pagination.entriesPerPage);

  const handleSelectUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedUsers(selected ? currentUsers.map((user) => user.id) : []);
  };

  const handleFiltersChange = (newFilters: UserFilters) => {
    setFilters(newFilters);
    // TODO: Make API call to fetch filtered users
    // Reset to first page when filters change
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
    // TODO: Make API call to fetch users for the new page/page size
  };

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">Manage</h5>
        </div>
      </Header>
      <div className="p-6 bg-gray-50">
        <UsersFilters
          filters={filters}
          onFiltersChange={handleFiltersChange}
          newUserButton={
            <CreateNewUser>
              <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white h-8 px-4 text-xs">
                New User
              </Button>
            </CreateNewUser>
          }
        />
        <UsersTable
          users={currentUsers}
          selectedUsers={selectedUsers}
          onSelectUser={handleSelectUser}
          onSelectAll={handleSelectAll}
        />
        <UsersPagination
          pagination={pagination}
          onPaginationChange={handlePaginationChange}
        />
      </div>
    </>
  );
}
