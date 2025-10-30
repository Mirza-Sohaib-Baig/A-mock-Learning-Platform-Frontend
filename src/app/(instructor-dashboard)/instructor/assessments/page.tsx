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

export default function InstructorAssessments() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<ExamsQueryParams>({
    page: 1,
    limit: 10,
    examCategory: "pre_assessment,post_assessment",
  });
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [duplicateDialogOpen, setDuplicateDialogOpen] = useState(false);
  const [examToDelete, setExamToDelete] = useState<Exam | null>(null);
  const [examToDuplicate, setExamToDuplicate] = useState<Exam | null>(null);
  const [showTypeModal, setShowTypeModal] = useState(false);
  const router = useRouter();

  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);

  const { data: examsResponse, isLoading, error, refetch } = useExams(filters);
  const deleteExamMutation = useDeleteExam();
  const duplicateExamMutation = useDuplicateExam();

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

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedValue]);

  const handleEdit = (exam: Exam) => {
    if (exam.examCategory === "pre_assessment") {
      router.push(`/instructor/assessments/pre_assessment/${exam.id}`);
    } else if (exam.examCategory === "post_assessment") {
      router.push(`/instructor/assessments/post_assessment/${exam.id}`);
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

  const handleCreateAssessment = (type: "pre_assessment" | "post_assessment") => {
    router.push(`/instructor/assessments/${type}`);
    setShowTypeModal(false);
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const allExams = examsResponse?.data?.items?.map(convertApiExamToFrontend) || [];
  const exams = allExams.filter(
    (exam) =>
      exam.examCategory === "pre_assessment" ||
      exam.examCategory === "post_assessment"
  );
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
        <div className="flex items-center justify-between mb-6">
          <div className="relative flex-1 max-w-md">
            <input
              type="text"
              placeholder="Search assessments..."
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

          <div className="flex items-center gap-3">
            <Button
              onClick={() => setShowTypeModal(true)}
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 px-6 py-2"
            >
              <Plus className="h-4 w-4 mr-2" />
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
                      <div className="col-span-1 border-r border-gray-200 dark:border-gray-600 pr-6 h-full">
                        <div className="mb-4">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                            {exam.title}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-1">
                            {exam.course?.name || "N/A"}
                          </p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">
                            {exam.examCategory === "pre_assessment"
                              ? "Pre-Assessment"
                              : "Post-Assessment"}
                          </p>
                        </div>
                      </div>

                      <div className="col-span-2 flex justify-between items-start">
                        <div className="flex gap-4">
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
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(exam)}
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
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
              </div>
            ) : (
              <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No assessments found
                </h3>
                <p className="text-gray-500 mb-6">
                  {searchValue
                    ? "Try adjusting your search criteria"
                    : "Get started by creating your first assessment"}
                </p>
                {!searchValue && (
                  <Button onClick={() => setShowTypeModal(true)}>Create Assessment</Button>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <AssessmentTypeModal
        open={showTypeModal}
        onOpenChange={setShowTypeModal}
        onSelectType={handleCreateAssessment}
      />

      <DeleteExamDialog
        exam={examToDelete}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        isLoading={deleteExamMutation.isPending}
      />

      <DuplicateExamDialog
        exam={examToDuplicate}
        open={duplicateDialogOpen}
        onOpenChange={setDuplicateDialogOpen}
        onConfirm={handleDuplicateConfirm}
        isLoading={duplicateExamMutation.isPending}
      />
    </>
  );
}