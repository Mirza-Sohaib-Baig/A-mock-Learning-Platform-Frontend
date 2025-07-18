"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Header } from "../_components/header";
import { UsersFilters } from "./_components/users-filters";
import { UsersTable } from "./_components/users-table";
import { UsersPagination } from "./_components/users-pagination";
import { CreateNewUser } from "./_components/create-new-user";
import { UserFilters, PaginationInfo, User } from "@/types/user";
import { httpClient } from "@/config/http-client";

export default function Users() {
  const [filters, setFilters] = useState<UserFilters>({
    search: "",
    role: "all",
    domain: "all",
  });

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);

  // 👇 Fetch users from API
  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await httpClient.get("/users", {
        params: {
          page: pagination.currentPage.toString(),
          limit: pagination.entriesPerPage.toString(),
          search: filters.search,
          role: filters.role,
          domain: filters.domain,
        },
        headers: {
          Authorization: `Bearer ${localStorage.getItem("access_token")}`, // Assuming token is stored in localStorage
        },
      });
      // const res = await fetch(`/api/users?${query}`);
      const data = res.data.data; // assuming API returns { items: User[], total: number }
      console.log("Fetched users:", data.items);
      setUsers(data.items); // assuming API returns { items: [], total: 100 }
      setPagination((prev) => ({
        ...prev,
        totalEntries: data.total,
        totalPages: Math.ceil(data.total / prev.entriesPerPage),
      }));
    } catch (err) {
      console.error("Failed to fetch users", err);
    } finally {
      setLoading(false);
    }
  };

  // Re-fetch when filters or page change
  useEffect(() => {
    fetchUsers();
  }, [filters, pagination.currentPage, pagination.entriesPerPage]);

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
      </div>
    </>
  );
}
