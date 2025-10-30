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
import { RQAssessmentCard } from "./_components/rq-assessment-card";
import { RQHeader } from "./_components/rq-header";

export default function InstructorRQResilience() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<AssessmentsQueryParams>({
    page: 1,
    limit: 10,
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [assessmentToDelete, setAssessmentToDelete] =
    useState<RQResilienceAssessment | null>(null);
  const router = useRouter();

  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);

  const {
    data: assessmentsResponse,
    isLoading,
    refetch,
  } = useAssessments(filters);
  const deleteAssessmentMutation = useDeleteAssessment();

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

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedValue]);

  const handleCreate = () => {
    localStorage.removeItem("rq_current_assessment_id");
    localStorage.removeItem("rq_current_assessment_title");
    localStorage.removeItem("rq_current_assessment_course");

    router.push("/instructor/rq-resilience/create");
  };

  const handleEdit = (assessment: RQResilienceAssessment) => {
    router.push(`/instructor/rq-resilience/${assessment.assessmentId}`);
  };

  const handleAssign = (assessment: RQResilienceAssessment) => {
    console.log("Assign assessment:", assessment);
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
          <Shield className="h-6 w-6 text-blue-600" />
          <h1 className="font-semibold text-lg">RQ Resilience</h1>
        </div>
      </Header>

      <div className="px-6 py-4">
        <RQHeader
          searchQuery={searchValue}
          onSearchChange={setSearchValue}
          onCreate={handleCreate}
        />

        {isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-4" />
            <p className="text-sm text-gray-500">Loading assessments...</p>
          </div>
        )}

        {!isLoading && (
          <div className="space-y-4">
            {assessments.length > 0 ? (
              <>
                <div className="text-sm text-gray-500">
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

                    <span className="text-sm text-gray-600">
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
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <Shield className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No assessments found
                </h3>
                <p className="text-gray-500 mb-6">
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
    </div>
  );
}