"use client";

import { InstructorHeader } from "@/app/(instructor-dashboard)/_components/instructor-header";
import { useInstructorLearners } from "@/hooks/use-instructor-learners";
import { PaginationInfo } from "@/types/user";
import { useEffect, useState } from "react";
import { LearnersTable } from "./_components/learners-table";
import { UsersPagination } from "@/app/(instructor-dashboard)/instructor/users/_components/users-pagination";

export default function InstructorLearnersPage() {
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  const {
    items: learners,
    total,
    totalPages,
    isLoading,
    refetch,
    deleteLearner,
    isDeleting,
  } = useInstructorLearners({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
  });

  useEffect(() => {
    setPagination((prev) => ({
      ...prev,
      totalEntries: total,
      totalPages,
    }));
  }, [total, totalPages]);

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  const handleDelete = async (userId: string) => {
    await deleteLearner(userId);
    refetch();
  };

  return (
    <>
      <InstructorHeader>
        <div>
          <h5 className="font-semibold text-base text-black">My Learners</h5>
          <p className="text-sm text-gray-600">View and manage your learners</p>
        </div>
      </InstructorHeader>
      <div className="p-6 bg-gray-50">
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading learners...</div>
          </div>
        ) : !learners || learners.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">No learners found</div>
          </div>
        ) : (
          <>
            <LearnersTable
              learners={learners}
              onDelete={handleDelete}
              isDeleting={isDeleting}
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
