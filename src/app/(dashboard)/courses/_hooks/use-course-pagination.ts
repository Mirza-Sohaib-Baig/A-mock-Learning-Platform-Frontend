import { PaginationInfo } from '@/types/user';
import { useCallback, useState } from 'react';

interface UsePaginationProps {
  initialPage?: number;
  initialLimit?: number;
}

export function useCoursePagination({
  initialPage = 1,
  initialLimit = 12,
}: UsePaginationProps = {}) {
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: initialPage,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: initialLimit,
  });

  const handlePaginationChange = useCallback(
    (updates: { currentPage?: number; entriesPerPage?: number }) => {
      setPagination((prev) => ({
        ...prev,
        ...updates,
        // Reset to page 1 if changing page size
        ...(updates.entriesPerPage && updates.entriesPerPage !== prev.entriesPerPage
          ? { currentPage: 1 }
          : {}),
      }));
    },
    []
  );

  const resetPagination = useCallback(() => {
    setPagination((prev) => ({
      ...prev,
      currentPage: 1,
    }));
  }, []);

  return {
    pagination,
    handlePaginationChange,
    resetPagination,
  };
}
