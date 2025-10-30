"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useUsers } from "@/hooks/use-users";
import { PaginationInfo, UserFilters } from "@/types/user";
import { useEffect, useState } from "react";
import { UsersFilters } from "./_components/users-filters";
import { UsersPagination } from "./_components/users-pagination";
import { UsersTable } from "./_components/users-table";

export default function InstructorUsers() {
  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);
  
  const [filters, setFilters] = useState<UserFilters>({
    search: "",
    role: "Student", // Filter to show only students for instructors
    department: "all",
  });

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  const { users, loading, total, totalPages, exportUsersCsv, isExportingCsv } = useUsers({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue || undefined,
    role: "Student", // Only show students for instructors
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
    setSelectedUsers((prev) => {
      const newSelection = prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId];
      return newSelection;
    });
  };

  const handleSelectAll = (selected: boolean) => {
    setSelectedUsers(selected && users ? users.map((user) => user.id) : []);
  };

  const handleExportCsv = () => {
    if (selectedUsers.length > 0) {
      // Export selected users
      exportUsersCsv({ userIds: selectedUsers });
    } else {
      // Export all users
      exportUsersCsv({ all: "all" });
    }
  };

  const handleFiltersChange = (newFilters: UserFilters) => {
    // Only update the search input state, not the filters that trigger API calls
    setSearchValue(newFilters.search);
    // Keep other filters (if any) in the filters state, but don't include search
    const { search, ...otherFilters } = newFilters;
    setFilters(prev => ({ ...prev, ...otherFilters, role: "Student" })); // Force Student role
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  return (
    <>
      <InstructorHeader>
        <div>
          <h5 className="font-semibold text-base text-black">Manage Students</h5>
          <p className="text-sm text-gray-600">View and manage your students</p>
        </div>
      </InstructorHeader>
      <div className="p-6 bg-gray-50">
        <UsersFilters
          filters={{ ...filters, search: searchValue }}
          onFiltersChange={handleFiltersChange}
          onExportCsv={handleExportCsv}
          isExportingCsv={isExportingCsv}
          selectedUsersCount={selectedUsers.length}
          newUserButton={null} // Instructors can't create users
        />

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading students...</div>
          </div>
        ) : !users || users.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">No students found</div>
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