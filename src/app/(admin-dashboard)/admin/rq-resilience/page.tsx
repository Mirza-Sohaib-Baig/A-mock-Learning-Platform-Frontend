"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import {
  useAssessments,
  useDeleteAssessment,
} from "@/hooks/use-rq-resilience-assessment";
import {
  AssessmentsQueryParams,
  RQResilienceAssessment,
} from "@/types/rq-resilience";
import { Loader2, Shield } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AssignOrganizationsModal } from "./_components/assign-organizations-modal";
import { RQAssessmentCard } from "./_components/rq-assessment-card";
import { RQHeader } from "./_components/rq-header";

export default function RQResiliencePage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<AssessmentsQueryParams>({
    page: 1,
    limit: 10,
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] =
    useState<RQResilienceAssessment | null>(null);
  const [assignDialogOpen, setAssignDialogOpen] = useState(false);
  const [assessmentToAssign, setAssessmentToAssign] =
    useState<RQResilienceAssessment | null>(null);
  const router = useRouter();

  // Debounced search with 3-second delay
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch(
    "",
    3000
  );

  // API hooks
  const {
    data: assessmentsResponse,
    isLoading,
    refetch,
  } = useAssessments(filters);
  const deleteAssessmentMutation = useDeleteAssessment();

  // Update filters when debounced search or page changes
  useEffect(() => {
    const newFilters: AssessmentsQueryParams = {
      page: currentPage,
      limit: 10,
    };

    if (debouncedValue.trim()) {
      newFilters.search = debouncedValue.trim();
    }

    setFilters(newFilters);
  }, [debouncedValue, currentPage]);

  // Reset to first page when search changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedValue]);

  const handleCreate = () => {
    // Clear any existing assessment from localStorage
    localStorage.removeItem("rq_current_assessment_id");
    localStorage.removeItem("rq_current_assessment_title");
    localStorage.removeItem("rq_current_assessment_course");

    router.push("/admin/rq-resilience/create");
  };

  const handleEdit = (assessment: RQResilienceAssessment) => {
    // Navigate to edit route with assessment ID
    router.push(`/admin/rq-resilience/${assessment.assessmentId}`);
  };

  const handleAssign = (assessment: RQResilienceAssessment) => {
    setAssessmentToAssign(assessment);
    setAssignDialogOpen(true);
  };

  const handleDelete = (assessment: RQResilienceAssessment) => {
    setAssessmentToDelete(assessment);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!assessmentToDelete) return;

    try {
      await deleteAssessmentMutation.mutateAsync(
        assessmentToDelete.assessmentId
      );
      setDeleteDialogOpen(false);
      setAssessmentToDelete(null);
      refetch();
    } catch (error) {
      console.error("Failed to delete assessment:", error);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  const assessments = assessmentsResponse?.items || [];
  const totalPages =
    assessmentsResponse?.totalPages ||
    (assessmentsResponse?.total
      ? Math.ceil(assessmentsResponse.total / 10)
      : 1);

  return (
    <div className="relative h-screen">
      <Header>
        <div className="flex items-center gap-2">
          <h1 className="font-semibold text-lg text-foreground">Resilience Readiness Index™</h1>
        </div>
      </Header>

      <div className="px-6 py-4">
        {/* Header with Search and Create */}
        <RQHeader
          searchQuery={searchValue}
          onSearchChange={setSearchValue}
          onCreate={handleCreate}
        />

        {/* Loading State */}
        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
            <p className="text-sm text-gray-500 dark:text-muted-foreground">Loading assessments...</p>
          </div>
        )}

        {/* Assessments List */}
        {!isLoading && (
          <div className="space-y-4">
            {assessments.length > 0 ? (
              <>
                {/* Results count */}
                <div className="text-sm text-gray-500 dark:text-muted-foreground">
                  Showing {assessments.length} of{" "}
                  {assessmentsResponse?.total || 0} assessments
                </div>

                {assessments.map((assessment) => (
                  <RQAssessmentCard
                    key={assessment.assessmentId}
                    assessment={assessment}
                    onEdit={handleEdit}
                    onAssign={handleAssign}
                    onDelete={handleDelete}
                    isDeleting={deleteAssessmentMutation.isPending}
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
              <div className="text-center py-12 bg-white dark:bg-card rounded-lg border border-gray-200 dark:border-border">
                <Shield className="h-12 w-12 text-gray-400 dark:text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-foreground mb-2">
                  No assessments found
                </h3>
                <p className="text-gray-500 dark:text-muted-foreground mb-6">
                  {searchValue
                    ? "Try adjusting your search criteria"
                    : "Get started by creating your first RQ Resilience assessment"}
                </p>
                {!searchValue && (
                  <Button onClick={handleCreate}>Create Assessment</Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Assessment</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete &quot;{assessmentToDelete?.title}
              &quot;? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
              disabled={deleteAssessmentMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteConfirm}
              disabled={deleteAssessmentMutation.isPending}
            >
              {deleteAssessmentMutation.isPending && (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              )}
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Assign Organizations Dialog */}
      <AssignOrganizationsModal
        open={assignDialogOpen}
        onOpenChange={setAssignDialogOpen}
        assessment={assessmentToAssign}
        onAssigned={() => {
          refetch();
          setAssessmentToAssign(null);
        }}
      />
    </div>
  );
}
