"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useUsers } from "@/hooks/use-users";
import { PaginationInfo, UserFilters } from "@/types/user";
import { useEffect, useState } from "react";
import { CreateNewUser } from "./_components/create-new-user";
import { UsersFilters } from "./_components/users-filters";
import { UsersPagination } from "./_components/users-pagination";
import { UsersTable } from "./_components/users-table";
import { usePermission } from "@/hooks/use-permission";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

export default function Users() {
  const { whoamiUser, isLoading: isAuthLoading } = useAuth();
  const { selectedRoleId } = useSidebar();

  // Check permissions for Users.Account module
  const { canCreate } = usePermission("Users", "Account");

  // Check List permission for Users.Account
  const canList = hasWhoamiPermission(whoamiUser, "Users", "Account", "List", selectedRoleId);

  // Show loading while auth is loading or user data is not available
  const isPermissionLoading = isAuthLoading || !whoamiUser;
  
  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);
  
  const [filters, setFilters] = useState<UserFilters>({
    search: "",
    role: "all",
    department: "all", // Keep for type compatibility but won't be used
    joinDateFrom: undefined,
    joinDateTo: undefined,
    organizationId: undefined,
    phoneNumber: undefined,
    employmentStatus: undefined,
    status: undefined,
  });

  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  const { users, loading, total, totalPages, deleteUser, exportUsersCsv, isDeleting, isExportingCsv } = useUsers({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue || undefined,
    role: filters.role === "all" ? undefined : filters.role,
    joinDateFrom: filters.joinDateFrom,
    joinDateTo: filters.joinDateTo,
    organizationId: filters.organizationId,
    phoneNumber: filters.phoneNumber,
    employmentStatus: filters.employmentStatus,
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

  const handleSelectUser = (userId: string) => {
    console.log("handleSelectUser called with userId:", userId);
    console.log("Current selectedUsers:", selectedUsers);
    console.log("User already selected:", selectedUsers.includes(userId));
    
    setSelectedUsers((prev) => {
      const newSelection = prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId];
      
      console.log("New selectedUsers:", newSelection);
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
    setFilters(prev => ({ ...prev, ...otherFilters }));
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handleAdvancedFiltersApply = (advancedFilters: {
    role?: string;
    joinDateFrom?: string;
    joinDateTo?: string;
    organizationId?: string;
    phoneNumber?: string;
    employmentStatus?: string;
    status?: string;
  }) => {
    setFilters(prev => ({
      ...prev,
      role: advancedFilters.role && advancedFilters.role !== "" ? advancedFilters.role : "all",
      joinDateFrom: advancedFilters.joinDateFrom || undefined,
      joinDateTo: advancedFilters.joinDateTo || undefined,
      organizationId: advancedFilters.organizationId && advancedFilters.organizationId !== "" ? advancedFilters.organizationId : undefined,
      phoneNumber: advancedFilters.phoneNumber || undefined,
      employmentStatus: advancedFilters.employmentStatus && advancedFilters.employmentStatus !== "" ? advancedFilters.employmentStatus : undefined,
      status: advancedFilters.status && advancedFilters.status !== "" ? advancedFilters.status : undefined,
    }));
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-base text-foreground">Manage</h5>
        </div>
      </Header>
      <div className="p-6 bg-gray-50 dark:bg-background">
        <UsersFilters
          filters={{ ...filters, search: searchValue }}
          onFiltersChange={handleFiltersChange}
          onAdvancedFiltersApply={handleAdvancedFiltersApply}
          onExportCsv={handleExportCsv}
          isExportingCsv={isExportingCsv}
          selectedUsersCount={selectedUsers.length}
          newUserButton={
            canCreate ? (
              <CreateNewUser>
                <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white h-8 px-4 text-xs">
                  New User
                </Button>
              </CreateNewUser>
            ) : null
          }
        />

        {isPermissionLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">Loading users...</div>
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
            <div className="text-gray-500 dark:text-muted-foreground">Loading users...</div>
          </div>
        ) : !users || users.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">No users found</div>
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
