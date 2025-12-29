"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useDeleteExam, useDuplicateExam, useDuplicateAsPostAssessment, useExams } from "@/hooks/use-exams";
import { ExamsQueryParams } from "@/services/exams-api";
import { Exam, convertApiExamToFrontend } from "@/types/exam";
import { ExamType } from "@/types/exam-type";
import { AlertCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteExamDialog } from "./_components/delete-exam-dialog";
import { DuplicateExamDialog } from "./_components/duplicate-exam-dialog";
import { ExamCard } from "./_components/exam-card";
import { ExamsHeader } from "./_components/exams-header";
import { ExamsFilterPanel } from "./_components/exams-filter-panel";

export default function ExamsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<ExamsQueryParams>({
    page: 1,
    limit: 10,
  });
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [appliedFilters, setAppliedFilters] = useState<{
    examCategory?: string;
    examSubtype?: string;
    status?: string;
  }>({});
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState<Exam | null>(null);
  const [examToDuplicate, setExamToDuplicate] = useState<Exam | null>(null);
  const router = useRouter();

  // Debounced search with 3-second delay
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);

  // API hooks
  const { data: examsResponse, isLoading, error, refetch } = useExams(filters);
  const deleteExamMutation = useDeleteExam();
  const duplicateExamMutation = useDuplicateExam();
  const duplicateAsPostAssessmentMutation = useDuplicateAsPostAssessment();

  // Update filters when debounced search, page, or applied filters change
  useEffect(() => {
    const newFilters: ExamsQueryParams = {
      page: currentPage,
      limit: 10,
    };

    if (debouncedValue.trim()) {
      newFilters.search = debouncedValue.trim();
    }

    // Add filter parameters
    if (appliedFilters.examCategory) {
      newFilters.examCategory = appliedFilters.examCategory;
    }
    if (appliedFilters.examSubtype) {
      newFilters.examSubtype = appliedFilters.examSubtype;
    }
    if (appliedFilters.status) {
      newFilters.status = appliedFilters.status as "draft" | "published" | "scheduled" | "archived";
    }

    setFilters(newFilters);
  }, [debouncedValue, currentPage, appliedFilters]);

  // Reset to first page when search or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedValue, appliedFilters]);

  const handleEdit = (exam: Exam) => {
    console.log("Edit exam:", exam);
    
    // Check if it's a pre or post assessment first
    if (exam.examCategory === "pre_assessment") {
      router.push(`/admin/assessments/pre_assessment/${exam.id}`);
      return;
    } else if (exam.examCategory === "post_assessment") {
      router.push(`/admin/assessments/post_assessment/${exam.id}`);
      return;
    }
    
    // For regular exams, navigate based on examCategory
    if (exam.examCategory === 'proctored') {
      router.push(`/admin/exams/proctored/${exam.id}`);
    } else if (exam.examCategory === 'practice_assignment') {
      router.push(`/admin/exams/practice-assignment/${exam.id}`);
    } else if (exam.examCategory === 'practicum') {
      router.push(`/admin/exams/practicum/${exam.id}`);
    } else {
      // Fallback
      router.push(`/admin/exams/${exam.examCategory}/${exam.id}`);
    }
  };

  const handleDuplicate = (exam: Exam) => {
    setExamToDuplicate(exam);
    setDuplicateDialogOpen(true);
  };

  const handleCreatePostAssessment = async (exam: Exam) => {
    try {
      await duplicateAsPostAssessmentMutation.mutateAsync(exam.id);
    } catch (error) {
      console.error("Failed to create post-assessment:", error);
      // Error is already handled by the mutation hook
    }
  };

  const handleDuplicateConfirm = async () => {
    if (examToDuplicate) {
      try {
        await duplicateExamMutation.mutateAsync(examToDuplicate.id);
        setDuplicateDialogOpen(false);
        setExamToDuplicate(null);
      } catch (error) {
        console.error("Failed to duplicate exam:", error);
        // Don't close dialog on error, let user see the error message
      }
    }
  };

  const handleDelete = (exam: Exam) => {
    setExamToDelete(exam);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (examToDelete) {
      try {
        await deleteExamMutation.mutateAsync(examToDelete.id);
        setDeleteDialogOpen(false);
        setExamToDelete(null);
      } catch (error) {
        console.error("Failed to delete exam:", error);
        // Don't close dialog on error, let user see the error message
      }
    }
  };

  const handleCreateExam = (type: ExamType) => {
    if (type === ExamType.PROCTORED) {
      router.push(`/admin/exams/proctored`);
    } else if (type === ExamType.PRACTICE_ASSIGNMENT) {
      router.push(`/admin/exams/practice-assignment`);
    } else if (type === ExamType.PRE_POST_ASSESSMENT) {
      router.push(`/admin/assessments/create`);
    } else if (type === ExamType.PRE_ASSESSMENT) {
      router.push(`/admin/assessments/pre_assessment`);
    } else if (type === ExamType.POST_ASSESSMENT) {
      router.push(`/admin/assessments/post_assessment`);
    } else {
      router.push(`/admin/exams/${type}`);
    }
  };

  const handleQuickSchedule = () => {
    router.push("/admin/exams/quick-schedule");
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleFiltersChange = (newFilters: {
    examCategory?: string;
    examSubtype?: string;
    status?: string;
  }) => {
    setAppliedFilters(newFilters);
  };

  const handleClearFilters = () => {
    setAppliedFilters({});
  };

  const hasActiveFilters = !!(appliedFilters.examCategory || appliedFilters.examSubtype || appliedFilters.status);

  // Convert API data to frontend format
  const exams = examsResponse?.data?.items?.map(convertApiExamToFrontend) || [];
  const totalPages = Math.ceil((examsResponse?.data?.total || 0) / 10);

  if (error) {
    return (
      <div className="flex flex-col h-full">
        <Header>
          <HeaderTitle>All Assessments</HeaderTitle>
        </Header>
        <div className="flex-1 p-4 sm:p-6 flex items-center justify-center">
          <div className="text-center max-w-md">
            <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-foreground mb-2">Failed to load exams</h3>
            <p className="text-sm text-gray-500 dark:text-muted-foreground mb-4">
              {error?.message || "An error occurred while loading exams"}
            </p>
            <Button onClick={() => refetch()}>Try Again</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="flex flex-col h-full">
        <Header>
          <HeaderTitle>All Assessments</HeaderTitle>
        </Header>

        <div className="flex-1 p-4 sm:p-6 overflow-auto">
          {/* Original Header with Search and Action Buttons */}
          <ExamsHeader
            searchQuery={searchValue}
            onSearchChange={setSearchValue}
            onCreateExam={handleCreateExam}
            onQuickSchedule={handleQuickSchedule}
            onFilterClick={() => setFilterPanelOpen(true)}
            hasActiveFilters={hasActiveFilters}
          />

          {/* Loading State */}
          {isLoading && (
            <div className="space-y-4">
              {Array.from({ length: 3 }).map((_, index) => (
                <div key={index} className="bg-white dark:bg-card rounded-lg shadow p-6">
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-2 flex-1">
                      <Skeleton className="h-6 w-3/4" />
                      <Skeleton className="h-4 w-1/2" />
                    </div>
                    <div className="flex gap-2">
                      <Skeleton className="h-8 w-16" />
                      <Skeleton className="h-8 w-16" />
                      <Skeleton className="h-8 w-16" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Exams Grid */}
          {!isLoading && (
            <div className="space-y-4">
              {exams.length > 0 ? (
                <>
                  {/* Results count */}
                  <div className="text-sm text-gray-500 dark:text-muted-foreground">
                    Showing {exams.length} of {examsResponse?.data?.total || 0} exams
                  </div>

                  {exams.map((exam) => (
                    <ExamCard
                      key={exam.id}
                      exam={exam}
                      onEdit={handleEdit}
                      onDuplicate={handleDuplicate}
                      onCreatePostAssessment={handleCreatePostAssessment}
                      onDelete={handleDelete}
                      isDeleting={deleteExamMutation.isPending}
                      isDuplicating={duplicateExamMutation.isPending}
                      isCreatingPostAssessment={duplicateAsPostAssessmentMutation.isPending}
                    />
                  ))}

                  {/* Pagination */}
                  {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 mt-6">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage - 1)}
                        disabled={currentPage === 1}
                      >
                        Previous
                      </Button>
                      
                      <span className="text-sm text-gray-600 dark:text-muted-foreground">
                        Page {currentPage} of {totalPages}
                      </span>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handlePageChange(currentPage + 1)}
                        disabled={currentPage === totalPages}
                      >
                        Next
                      </Button>
                    </div>
                  )}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="text-gray-400 mb-2">
                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <h3 className="text-sm font-medium text-gray-900 dark:text-foreground mb-1">No exams found</h3>
                  <p className="text-xs text-gray-500 dark:text-muted-foreground text-center max-w-sm">
                    {searchValue 
                      ? "No exams match your search criteria." 
                      : "Get started by creating your first exam."}
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteExamDialog
        exam={examToDelete}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        isLoading={deleteExamMutation.isPending}
      />

      {/* Duplicate Confirmation Dialog */}
      <DuplicateExamDialog
        exam={examToDuplicate}
        open={duplicateDialogOpen}
        onOpenChange={setDuplicateDialogOpen}
        onConfirm={handleDuplicateConfirm}
        isLoading={duplicateExamMutation.isPending}
      />

      {/* Filter Panel */}
      <ExamsFilterPanel
        open={filterPanelOpen}
        onOpenChange={setFilterPanelOpen}
        filters={appliedFilters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />
    </>
  );
}
