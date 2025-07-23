"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "../_components/header";
import { UsersFilters } from "./_components/users-filters";
import { UsersTable } from "./_components/users-table";
import { UsersPagination } from "./_components/users-pagination";
import { CreateNewUser } from "./_components/create-new-user";
import { UserFilters, PaginationInfo, User } from "@/types/user";
import { useUsers } from "@/hooks/use-users";

export default function Users() {
  const [filters, setFilters] = useState<UserFilters>({
    search: "",
    role: "all",
    department: "all",
  });

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  const { users, loading, total, totalPages, deleteUser, isDeleting } = useUsers({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: filters.search || undefined,
    role: filters.role === "all" ? undefined : filters.role,
    department: filters.department === "all" ? undefined : filters.department,
  });

  // Update pagination when data changes
  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      totalEntries: total,
      totalPages: totalPages,
    }));
  }, [total, totalPages]);

  const handleSelectUser = (userId: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedUsers(selected ? users.map((user) => user.id) : []);
  };

  const handleFiltersChange = (newFilters: UserFilters) => {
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

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading users...</div>
          </div>
        ) : users.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">No users found</div>
          </div>
        ) : (
          <>
            <UsersTable
              users={users}
              selectedUsers={selectedUsers}
              onSelectUser={handleSelectUser}
              onSelectAll={handleSelectAll}
            />

            <UsersPagination
              pagination={pagination}
              onPaginationChange={handlePaginationChange}
            />
          </>
        )}
      </div>
    </>
  );
}
