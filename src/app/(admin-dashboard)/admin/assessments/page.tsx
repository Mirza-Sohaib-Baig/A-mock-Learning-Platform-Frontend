"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useDeleteExam, useDuplicateExam, useExams } from "@/hooks/use-exams";
import { ExamsQueryParams } from "@/services/exams-api";
import { Exam, convertApiExamToFrontend } from "@/types/exam";
import { AlertCircle, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { DeleteExamDialog } from "../exams/_components/delete-exam-dialog";
import { DuplicateExamDialog } from "../exams/_components/duplicate-exam-dialog";
import { AssessmentTypeModal } from "./_components/assessment-type-modal";

export default function AssessmentsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<ExamsQueryParams>({
    page: 1,
    limit: 10,
    // Filter to show only assessments
    examCategory: "pre_assessment,post_assessment",
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState<Exam | null>(null);
  const [examToDuplicate, setExamToDuplicate] = useState<Exam | null>(null);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const router = useRouter();

  // Debounced search with 3-second delay
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch(
    "",
    3000
  );

  // API hooks
  const { data: examsResponse, isLoading, error, refetch } = useExams(filters);
  const deleteExamMutation = useDeleteExam();
  const duplicateExamMutation = useDuplicateExam();

  // Update filters when debounced search or page changes
  useEffect(() => {
    const newFilters: ExamsQueryParams = {
      page: currentPage,
      limit: 10,
      examCategory: "pre_assessment,post_assessment",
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

  const handleEdit = (exam: Exam) => {
    console.log("Edit assessment:", exam);
    // Navigate to the appropriate assessment type page for editing
    if (exam.examCategory === "pre_assessment") {
      router.push(`/admin/assessments/pre_assessment/${exam.id}`);
    } else if (exam.examCategory === "post_assessment") {
      router.push(`/admin/assessments/post_assessment/${exam.id}`);
    } else {
      toast.error("Unknown assessment type");
    }
  };

  const handleDuplicate = (exam: Exam) => {
    setExamToDuplicate(exam);
    setDuplicateDialogOpen(true);
  };

  const handleDuplicateConfirm = async () => {
    if (examToDuplicate) {
      try {
        await duplicateExamMutation.mutateAsync(examToDuplicate.id);
        setDuplicateDialogOpen(false);
        setExamToDuplicate(null);
      } catch (error) {
        console.error("Failed to duplicate assessment:", error);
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
        console.error("Failed to delete assessment:", error);
      }
    }
  };

  const handleCreateAssessment = (
    type: "pre_assessment" | "post_assessment"
  ) => {
    router.push(`/admin/assessments/${type}`);
    setShowTypeModal(false);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  // Convert API data to frontend format and filter to only show assessments
  const allExams =
    examsResponse?.data?.items?.map(convertApiExamToFrontend) || [];

  // Debug: Log all exams to see what we're getting
  console.log("All exams from API:", allExams);
  console.log(
    "Exam categories:",
    allExams.map((e) => ({ title: e.title, category: e.examCategory }))
  );

  const exams = allExams.filter(
    (exam) =>
      exam.examCategory === "pre_assessment" ||
      exam.examCategory === "post_assessment"
  );

  console.log("Filtered assessments:", exams);

  // Calculate total pages based on filtered assessments, not API total
  const totalPages = Math.ceil(exams.length / 10);

  if (error) {
    return (
      <div className="flex flex-col h-full">
        <Header>
          <HeaderTitle>Assessments</HeaderTitle>
        </Header>
        <div className="flex flex-col items-center justify-center flex-1 gap-4">
          <AlertCircle className="h-12 w-12 text-red-500" />
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Error Loading Assessments
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Failed to load assessments. Please try again.
            </p>
            <Button onClick={() => refetch()}>Retry</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Header>
        <div className="flex items-center justify-between w-full">
          <HeaderTitle>Assessments</HeaderTitle>
          <Button
            onClick={() => setShowTypeModal(true)}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
          >
            <Plus className="h-4 w-4 mr-2" />
            Create Assessment
          </Button>
        </div>
      </Header>
      <div className="p-6">
        {/* Custom search and pagination for assessments */}
        <div className="flex items-center justify-between mb-6">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search assessments..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full px-4 py-2 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg
              className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <div className="flex items-center gap-2 ml-4">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {exams.length} total
            </span>
            {totalPages > 1 && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Previous
                </button>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Page {currentPage} of {totalPages}
                </span>
                <button
                  onClick={() =>
                    handlePageChange(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3 py-1 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
                >
                  Next
                </button>
              </div>
            )}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-4 mt-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-24 w-full" />
            ))}
          </div>
        ) : (
          <div className="mt-6">
            {exams.length > 0 ? (
              <div className="space-y-4">
                {exams.map((exam) => (
                  <div
                    key={exam.id}
                    className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-200 dark:border-gray-700"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {exam.title}
                          </h3>
                          <span className="px-3 py-1 text-xs font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            {exam.examCategory === "pre_assessment"
                              ? "Pre-Assessment"
                              : "Post-Assessment"}
                          </span>
                          <span
                            className={`px-3 py-1 text-xs font-medium rounded-full ${
                              exam.status === "Published"
                                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                                : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200"
                            }`}
                          >
                            {exam.status}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                          {exam.course.name}
                        </p>
                        <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                          <span>Duration: {exam.duration} min</span>
                          <span>Total Marks: {exam.totalMarks}</span>
                          <span>Passing Marks: {exam.passingMarks}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEdit(exam)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDuplicate(exam)}
                        >
                          Duplicate
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(exam)}
                          className="text-red-600 hover:text-red-700"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="text-gray-400 dark:text-gray-500 mb-2">
                  <svg
                    className="w-12 h-12"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                    />
                  </svg>
                </div>
                <h3 className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                  No assessments found
                </h3>
                <p className="text-xs text-gray-600 dark:text-gray-400 text-center max-w-sm mb-4">
                  {searchValue
                    ? "No assessments match your search criteria."
                    : "Get started by creating your first assessment."}
                </p>
                <Button
                  onClick={() => setShowTypeModal(true)}
                  className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Assessment
                </Button>
              </div>
            )}
          </div>
        )}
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

      {/* Assessment Type Selection Modal */}
      <AssessmentTypeModal
        open={showTypeModal}
        onOpenChange={setShowTypeModal}
        onSelectType={handleCreateAssessment}
      />
    </>
  );
}
