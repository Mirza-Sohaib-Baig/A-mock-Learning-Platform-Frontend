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
        </div>
      </Header>
      <div className="p-6">
        {/* Search and Filters Section */}
        <div className="flex items-center justify-between mb-6">
          {/* Search Bar */}
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search users..."
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              className="w-full px-4 py-2 pl-14 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <svg
              className="absolute left-2 top-1/2 h-8 w-8 -translate-y-1/2 text-white bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg p-2"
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

          {/* Filter Dropdowns and Create Button - Right Side */}
          <div className="flex items-center gap-3">
            <select className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
              <option>Select Category</option>
              <option>General</option>
              <option>Technical</option>
            </select>

            <select className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm">
              <option>Select Type</option>
              <option>Pre-Assessment</option>
              <option>Post-Assessment</option>
            </select>

            <Button
              variant="outline"
              className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white text-sm hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              Quick Schedule
            </Button>

            <Button
              onClick={() => setShowTypeModal(true)}
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 px-6 py-2"
            >
              Create
            </Button>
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
                    className="relative bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm border border-gray-300 dark:border-gray-600"
                  >
                    <div className="grid grid-cols-3 gap-6">
                      {/* Left Column - Title and Info */}
                      <div className="col-span-1 border-r border-gray-200 dark:border-gray-600 pr-6 h-full">
                        <div className="mb-4">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                            {exam.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                            {exam.course?.name || "N/A"}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            Instructor: N/A
                          </p>
                        </div>

                        {/* Info Icons Row */}
                        <div className="flex items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
                          <div className="flex items-center gap-1">
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                            <span>{exam.duration || "N/A"} minutes</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                              />
                            </svg>
                            <span>N/A Submitted</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <svg
                              className="w-4 h-4"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                            <span>N/A</span>
                          </div>
                        </div>
                      </div>

                      {/* Middle Column - Assessment Details */}
                      <div className="col-span-1 flex flex-col justify-center border-r border-gray-200 dark:border-gray-600 pr-6 h-full">
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="text-gray-500 dark:text-gray-400">
                            <span className="font-medium">Total marks:</span>{" "}
                            <span className="text-gray-900 dark:text-white font-bold">
                              {exam.totalMarks || "N/A"}
                            </span>
                          </div>
                          <div className="text-gray-500 dark:text-gray-400">
                            <span className="font-medium">Passing Marks:</span>{" "}
                            <span className="text-gray-900 dark:text-white font-bold">
                              {exam.passingMarks || "N/A"}
                            </span>
                          </div>
                          <div className="text-gray-500 dark:text-gray-400">
                            <span className="font-medium">Type:</span>{" "}
                            <span className="text-gray-900 dark:text-white font-bold">
                              {exam.examCategory === "pre_assessment"
                                ? "Pre-Assessment"
                                : exam.examCategory === "post_assessment"
                                ? "Post-Assessment"
                                : "N/A"}
                            </span>
                          </div>
                          <div className="text-gray-500 dark:text-gray-400">
                            <span className="font-medium">Questions:</span>{" "}
                            <span className="text-gray-900 dark:text-white font-bold">
                              N/A
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right Column - Action Buttons */}
                      <div className="col-span-1 flex flex-col justify-center items-center pl-6">
                        {/* Edit Button - Top Right */}
                        <div className="absolute top-4 right-4">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(exam)}
                            className="text-gray-600 hover:text-gray-900 p-1 h-auto text-xs"
                          >
                            <svg
                              className="w-3 h-3 mr-1"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                              />
                            </svg>
                            Edit
                          </Button>
                        </div>

                        {/* Action Buttons - Centered */}
                        <div className="flex items-center gap-2 w-full max-w-xs">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDuplicate(exam)}
                            className="flex-1 bg-gray-800 hover:bg-gray-900 text-white border-gray-800 text-sm py-2"
                          >
                            Duplicate
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDelete(exam)}
                            className="flex-1 bg-pink-500 hover:bg-pink-600 text-white border-pink-500 text-sm py-2"
                          >
                            Delete
                          </Button>
                        </div>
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

        {/* Pagination */}
        {exams.length > 0 && totalPages > 1 && (
          <div className="flex items-center justify-center mt-8 gap-4">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M15 19l-7-7 7-7"
                />
              </svg>
            </button>
            <button
              onClick={() =>
                handlePageChange(Math.min(totalPages, currentPage + 1))
              }
              disabled={currentPage === totalPages}
              className="p-2 border border-gray-300 dark:border-gray-600 rounded disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50 dark:hover:bg-gray-700"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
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
