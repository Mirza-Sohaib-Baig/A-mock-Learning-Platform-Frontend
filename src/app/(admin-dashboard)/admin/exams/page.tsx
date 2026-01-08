"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useDeleteExam, useDuplicateExam, useDuplicateAsPostAssessment, useExams } from "@/hooks/use-exams";
import { useExamSubmissions } from "@/hooks/use-exam-submissions";
import { useAssignmentSubmissions } from "@/hooks/use-assignment-submissions";
import { ExamsQueryParams } from "@/services/exams-api";
import { ExamSubmissionsQueryParams } from "@/services/exam-submissions-api";
import { AssignmentSubmissionsQueryParams } from "@/services/assignment-submissions-api";
import { Exam, convertApiExamToFrontend } from "@/types/exam";
import { ExamType } from "@/types/exam-type";
import { AlertCircle, Search } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { DeleteExamDialog } from "./_components/delete-exam-dialog";
import { DuplicateExamDialog } from "./_components/duplicate-exam-dialog";
import { ExamCard } from "./_components/exam-card";
import { ExamsHeader } from "./_components/exams-header";
import { ExamsFilterPanel } from "./_components/exams-filter-panel";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

export default function ExamsPage() {
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const canGradeAssessment = hasWhoamiPermission(whoamiUser, "Assessments", "Assessment", "Grade", selectedRoleId);
  const canGradeAssignment = hasWhoamiPermission(whoamiUser, "Assessments", "Assignment", "Grade", selectedRoleId);
  
  // Check permission for Assessments.Assessment.List
  const canListAssessments = hasWhoamiPermission(whoamiUser, "Assessments", "Assessment", "List", selectedRoleId);
  
  const [activeTab, setActiveTab] = useState<"all" | "submissions" | "assignment-submissions">("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [submissionPage, setSubmissionPage] = useState(1);
  const [filters, setFilters] = useState<ExamsQueryParams>({
    page: 1,
    limit: 10,
  });
  const [submissionFilters, setSubmissionFilters] = useState<ExamSubmissionsQueryParams>({
    page: 1,
    limit: 10,
  });
  const [assignmentSubmissionPage, setAssignmentSubmissionPage] = useState(1);
  const [assignmentSubmissionFilters, setAssignmentSubmissionFilters] = useState<AssignmentSubmissionsQueryParams>({
    page: 1,
    limit: 10,
  });
  const { searchValue: assignmentSearchQuery, debouncedValue: debouncedAssignmentSearch, setSearchValue: setAssignmentSearchValue } = useDebouncedSearch("", 3000);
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
  const { searchValue: submissionSearchQuery, debouncedValue: debouncedSubmissionSearch, setSearchValue: setSubmissionSearchValue } = useDebouncedSearch("", 3000);

  // API hooks - only fetch when respective tab is active
  const { data: examsResponse, isLoading, error, refetch } = useExams(filters, activeTab === "all");
  const { data: submissionsResponse, isLoading: isLoadingSubmissions, error: submissionsError, refetch: refetchSubmissions } = useExamSubmissions(submissionFilters, activeTab === "submissions");
  const { data: assignmentSubmissionsResponse, isLoading: isLoadingAssignmentSubmissions, error: assignmentSubmissionsError, refetch: refetchAssignmentSubmissions } = useAssignmentSubmissions(assignmentSubmissionFilters, activeTab === "assignment-submissions");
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

  // Reset to "all" tab if current tab becomes unavailable due to permissions
  useEffect(() => {
    if (activeTab === "all" && !canListAssessments) {
      // If no permission for "All Assessments", switch to submissions if available, otherwise assignment-submissions
      if (canGradeAssessment && canListAssessments) {
        setActiveTab("submissions");
      } else if (canGradeAssignment) {
        setActiveTab("assignment-submissions");
      }
    }
    if (activeTab === "submissions" && (!canGradeAssessment || !canListAssessments)) {
      // If no permission, switch to "all" if available, otherwise assignment-submissions
      if (canListAssessments) {
        setActiveTab("all");
      } else if (canGradeAssignment) {
        setActiveTab("assignment-submissions");
      }
    }
    if (activeTab === "assignment-submissions" && !canGradeAssignment) {
      // If no permission, switch to "all" if available, otherwise submissions
      if (canListAssessments) {
        setActiveTab("all");
      } else if (canGradeAssessment && canListAssessments) {
        setActiveTab("submissions");
      }
    }
  }, [activeTab, canGradeAssessment, canGradeAssignment, canListAssessments]);

  // Update submission filters when debounced search or page changes
  useEffect(() => {
    const newFilters: ExamSubmissionsQueryParams = {
      page: submissionPage,
      limit: 10,
    };

    if (debouncedSubmissionSearch.trim()) {
      newFilters.search = debouncedSubmissionSearch.trim();
    }

    setSubmissionFilters(newFilters);
  }, [debouncedSubmissionSearch, submissionPage]);

  // Reset submission page when search changes
  useEffect(() => {
    setSubmissionPage(1);
  }, [debouncedSubmissionSearch]);

  // Update assignment submission filters when debounced search or page changes
  useEffect(() => {
    const newFilters: AssignmentSubmissionsQueryParams = {
      page: assignmentSubmissionPage,
      limit: 10,
    };

    if (debouncedAssignmentSearch.trim()) {
      newFilters.search = debouncedAssignmentSearch.trim();
    }

    setAssignmentSubmissionFilters(newFilters);
  }, [debouncedAssignmentSearch, assignmentSubmissionPage]);

  // Reset assignment submission page when search changes
  useEffect(() => {
    setAssignmentSubmissionPage(1);
  }, [debouncedAssignmentSearch]);

  // Refetch submissions when tab becomes active
  useEffect(() => {
    if (activeTab === "submissions" && !isLoadingSubmissions && !submissionsResponse) {
      refetchSubmissions();
    }
  }, [activeTab, isLoadingSubmissions, submissionsResponse, refetchSubmissions]);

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

  // Get submissions from API response
  // Try both possible data paths since API structure might vary
  const submissions = 
    submissionsResponse?.data?.data?.items ||  // Standard nested structure
    submissionsResponse?.data?.items ||         // Alternative flat structure
    [];
  const submissionTotalPages = Math.ceil(
    (submissionsResponse?.data?.data?.total || 
     submissionsResponse?.data?.total || 
     0) / 10
  );

  const handleViewSubmission = (instanceId: string) => {
    router.push(`/admin/exams/submissions/${instanceId}`);
  };

  const handleGradeSubmission = (instanceId: string) => {
    // Until grading flow is implemented, route to the same detail view
    router.push(`/admin/exams/submissions/${instanceId}`);
  };

  const handleSubmissionPageChange = (newPage: number) => {
    setSubmissionPage(newPage);
  };

  const handleAssignmentSubmissionPageChange = (newPage: number) => {
    setAssignmentSubmissionPage(newPage);
  };

  const handleViewAssignmentSubmission = (instanceId: string) => {
    router.push(`/admin/exams/assignment-submissions/${instanceId}`);
  };

  const handleGradeAssignmentSubmission = (instanceId: string) => {
    router.push(`/admin/exams/assignment-submissions/${instanceId}`);
  };

  // Convert API data to frontend format
  const exams = examsResponse?.data?.items?.map(convertApiExamToFrontend) || [];
  const totalPages = Math.ceil((examsResponse?.data?.total || 0) / 10);

  // If user has no permissions for any tab, show message
  if (!canListAssessments && !canGradeAssessment && !canGradeAssignment) {
    return (
      <div className="flex flex-col h-full">
        <Header>
          <HeaderTitle>All Assessments</HeaderTitle>
        </Header>
        <div className="flex-1 p-4 sm:p-6 flex items-center justify-center">
          <div className="text-center max-w-md">
            <AlertCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-foreground mb-2">No Access</h3>
            <p className="text-sm text-gray-500 dark:text-muted-foreground">
              You don't have permission to view assessments or submissions.
            </p>
          </div>
        </div>
      </div>
    );
  }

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
          {/* Segmented Control */}
          <div className="mb-4">
            <div className="inline-flex items-center bg-[#FAFAFA] dark:bg-gray-800 border border-[#EEEEEE] dark:border-gray-700 rounded-lg p-1 w-fit">
              {canListAssessments && (
                <button
                  onClick={() => setActiveTab("all")}
                  className={[
                    "px-6 py-2 text-sm font-medium rounded-md transition-colors",
                    activeTab === "all"
                      ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                      : "text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100",
                  ].join(" ")}
                >
                  All Assessments
                </button>
              )}
              {canGradeAssessment && canListAssessments && (
                <button
                  onClick={() => setActiveTab("submissions")}
                  className={[
                    "px-6 py-2 text-sm font-medium rounded-md transition-colors",
                    activeTab === "submissions"
                      ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                      : "text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100",
                  ].join(" ")}
                >
                  Learner Submissions
                </button>
              )}
              {canGradeAssignment && (
                <button
                  onClick={() => setActiveTab("assignment-submissions")}
                  className={[
                    "px-6 py-2 text-sm font-medium rounded-md transition-colors",
                    activeTab === "assignment-submissions"
                      ? "bg-white dark:bg-gray-900 text-gray-900 dark:text-white shadow-sm"
                      : "text-gray-500 dark:text-gray-300 hover:text-gray-700 dark:hover:text-gray-100",
                  ].join(" ")}
                >
                  Assignment Submissions
                </button>
              )}
            </div>
          </div>

          {activeTab === "all" && canListAssessments && (
            <>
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
            </>
          )}

          {activeTab === "submissions" && canListAssessments && (
            <>
              {/* Search Bar (right aligned) */}
              <div className="flex justify-end mb-6">
                <div className="relative w-full max-w-[280px]">
                  <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-8 h-8 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-md flex items-center justify-center">
                    <Search className="h-4 w-4 text-white" />
                  </div>
                  <Input
                    placeholder="Search by learner or Course...."
                    value={submissionSearchQuery}
                    onChange={(e) => setSubmissionSearchValue(e.target.value)}
                    className="pl-[44px] border-[#E4E4E4] dark:border-gray-700 text-black dark:text-white placeholder:text-[#989898] h-[38px] bg-white dark:bg-gray-900"
                  />
                </div>
              </div>

              {submissionsError && (
                <div className="flex flex-col items-center justify-center py-12 mb-4">
                  <div className="text-center max-w-md">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-foreground mb-2">Failed to load submissions</h3>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground mb-4">
                      {submissionsError?.message || "An error occurred while loading submissions"}
                    </p>
                    <Button onClick={() => refetchSubmissions()}>Try Again</Button>
                  </div>
                </div>
              )}

              {isLoadingSubmissions && (
                <div className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 overflow-hidden">
                  <div className="p-6">
                    <div className="space-y-4">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <div key={index} className="flex items-center gap-4">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-4 w-16" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {!isLoadingSubmissions && !submissionsError && (
                <>
                  {/* Learner Submissions Table */}
                  <div className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 overflow-hidden">
                    <Table>
                      <TableHeader className="border-b border-gray-200 dark:border-gray-700">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Learner Name
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Course Name
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Assessment Type
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Submitted At
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Grade
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Status
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4 text-right">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {submissions.length > 0 ? (
                          submissions.map((s) => (
                            <TableRow
                              key={s.instanceId}
                              className="border-b border-gray-100 dark:border-gray-800"
                            >
                              <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                {s.learnerName}
                              </TableCell>
                              <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                {s.courseName}
                              </TableCell>
                              <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                {s.assessmentType}
                              </TableCell>
                              <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                {format(new Date(s.submittedAt), "MMM dd, yyyy hh:mm a")}
                              </TableCell>
                              <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                {s.grade || "-"}
                              </TableCell>
                              <TableCell className="px-6 py-4">
                                <span
                                  className={[
                                    "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold",
                                    s.status === "Graded"
                                      ? "bg-[#EAF7EF] text-[#4AA46A]"
                                      : "bg-[#FFF4D6] text-[#F0B429]",
                                  ].join(" ")}
                                >
                                  {s.status}
                                </span>
                              </TableCell>
                              <TableCell className="px-6 py-4 text-right">
                                {s.status === "Graded" ? (
                                  <button
                                    type="button"
                                    onClick={() => handleViewSubmission(s.instanceId)}
                                    className="text-gray-900 dark:text-white underline underline-offset-4 font-medium hover:text-gray-700 dark:hover:text-gray-300"
                                  >
                                    View
                                  </button>
                                ) : (
                                  <Button
                                    size="sm"
                                    className="h-8 px-8 bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
                                    onClick={() => handleGradeSubmission(s.instanceId)}
                                  >
                                    Grade
                                  </Button>
                                )}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell colSpan={7} className="px-6 py-12 text-center">
                              <div className="flex flex-col items-center justify-center">
                                <div className="text-gray-400 mb-2">
                                  <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                  </svg>
                                </div>
                                <h3 className="text-sm font-medium text-gray-900 dark:text-foreground mb-1">No submissions found</h3>
                                <p className="text-xs text-gray-500 dark:text-muted-foreground text-center max-w-sm">
                                  {submissionSearchQuery
                                    ? "No submissions match your search criteria."
                                    : "No learner submissions available."}
                                </p>
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {submissionTotalPages > 1 && (
                    <div className="flex justify-center items-center gap-2 mt-6">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSubmissionPageChange(submissionPage - 1)}
                        disabled={submissionPage === 1}
                      >
                        Previous
                      </Button>
                      
                      <span className="text-sm text-gray-600 dark:text-muted-foreground">
                        Page {submissionPage} of {submissionTotalPages}
                      </span>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleSubmissionPageChange(submissionPage + 1)}
                        disabled={submissionPage === submissionTotalPages}
                      >
                        Next
                      </Button>
                    </div>
                  )}

                  {submissions.length > 0 && (
                    <div className="text-sm text-gray-500 dark:text-muted-foreground mt-4">
                      Showing {submissions.length} of {submissionsResponse?.data?.data?.total || 0} submissions
                    </div>
                  )}
                </>
              )}
            </>
          )}

          {activeTab === "assignment-submissions" && (
            <>
              {/* Search Bar (right aligned) */}
              <div className="flex justify-end mb-6">
                <div className="relative w-full max-w-[280px]">
                  <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-8 h-8 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-md flex items-center justify-center">
                    <Search className="h-4 w-4 text-white" />
                  </div>
                  <Input
                    placeholder="Search by learner or Course...."
                    value={assignmentSearchQuery}
                    onChange={(e) => setAssignmentSearchValue(e.target.value)}
                    className="pl-[44px] border-[#E4E4E4] dark:border-gray-700 text-black dark:text-white placeholder:text-[#989898] h-[38px] bg-white dark:bg-gray-900"
                  />
                </div>
              </div>

              {assignmentSubmissionsError && (
                <div className="flex flex-col items-center justify-center py-12 mb-4">
                  <div className="text-center max-w-md">
                    <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 dark:text-foreground mb-2">Failed to load assignment submissions</h3>
                    <p className="text-sm text-gray-500 dark:text-muted-foreground mb-4">
                      {assignmentSubmissionsError?.message || "An error occurred while loading assignment submissions"}
                    </p>
                    <Button onClick={() => refetchAssignmentSubmissions()}>Try Again</Button>
                  </div>
                </div>
              )}

              {isLoadingAssignmentSubmissions && (
                <div className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 overflow-hidden">
                  <div className="p-6">
                    <div className="space-y-4">
                      {Array.from({ length: 5 }).map((_, index) => (
                        <div key={index} className="flex items-center gap-4">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-40" />
                          <Skeleton className="h-4 w-24" />
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-4 w-16" />
                          <Skeleton className="h-4 w-20" />
                          <Skeleton className="h-4 w-16" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {!isLoadingAssignmentSubmissions && !assignmentSubmissionsError && (
                <>
                  {/* Assignment Submissions Table */}
                  <div className="border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 overflow-hidden">
                    <Table>
                      <TableHeader className="border-b border-gray-200 dark:border-gray-700">
                        <TableRow className="hover:bg-transparent">
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Learner Name
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Course Name
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Assignment Title
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Submitted At
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Grade
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4">
                            Status
                          </TableHead>
                          <TableHead className="text-[#9B9B9B] font-medium px-6 py-4 text-right">
                            Actions
                          </TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {(() => {
                          const assignmentSubmissions = 
                            assignmentSubmissionsResponse?.data?.data?.items || 
                            assignmentSubmissionsResponse?.data?.items || 
                            [];
                          const assignmentSubmissionTotalPages = Math.ceil(
                            (assignmentSubmissionsResponse?.data?.data?.total || 
                             assignmentSubmissionsResponse?.data?.total || 
                             0) / 10
                          );

                          return assignmentSubmissions.length > 0 ? (
                            assignmentSubmissions.map((s) => (
                              <TableRow
                                key={s.instanceId}
                                className="border-b border-gray-100 dark:border-gray-800"
                              >
                                <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                  {s.learnerName}
                                </TableCell>
                                <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                  {s.courseName}
                                </TableCell>
                                <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                  {s.assignmentTitle}
                                </TableCell>
                                <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                  {format(new Date(s.submittedAt), "MMM dd, yyyy hh:mm a")}
                                </TableCell>
                                <TableCell className="px-6 py-4 text-gray-900 dark:text-white">
                                  {s.grade || "-"}
                                </TableCell>
                                <TableCell className="px-6 py-4">
                                  <span
                                    className={[
                                      "inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold",
                                      s.status === "Graded"
                                        ? "bg-[#EAF7EF] text-[#4AA46A]"
                                        : "bg-[#FFF4D6] text-[#F0B429]",
                                    ].join(" ")}
                                  >
                                    {s.status}
                                  </span>
                                </TableCell>
                                <TableCell className="px-6 py-4 text-right">
                                  {s.status === "Graded" ? (
                                    <button
                                      type="button"
                                      onClick={() => handleViewAssignmentSubmission(s.instanceId)}
                                      className="text-gray-900 dark:text-white underline underline-offset-4 font-medium hover:text-gray-700 dark:hover:text-gray-300"
                                    >
                                      View
                                    </button>
                                  ) : (
                                    <Button
                                      size="sm"
                                      className="h-8 px-8 bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
                                      onClick={() => handleGradeAssignmentSubmission(s.instanceId)}
                                    >
                                      Grade
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))
                          ) : (
                            <TableRow>
                              <TableCell colSpan={7} className="px-6 py-12 text-center">
                                <div className="flex flex-col items-center justify-center">
                                  <div className="text-gray-400 mb-2">
                                    <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                  </div>
                                  <h3 className="text-sm font-medium text-gray-900 dark:text-foreground mb-1">No assignment submissions found</h3>
                                  <p className="text-xs text-gray-500 dark:text-muted-foreground text-center max-w-sm">
                                    {assignmentSearchQuery
                                      ? "No assignment submissions match your search criteria."
                                      : "No learner assignment submissions available."}
                                  </p>
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })()}
                      </TableBody>
                    </Table>
                  </div>

                  {/* Pagination */}
                  {(() => {
                    const assignmentSubmissions = 
                      assignmentSubmissionsResponse?.data?.data?.items || 
                      assignmentSubmissionsResponse?.data?.items || 
                      [];
                    const assignmentSubmissionTotalPages = Math.ceil(
                      (assignmentSubmissionsResponse?.data?.data?.total || 
                       assignmentSubmissionsResponse?.data?.total || 
                       0) / 10
                    );

                    return assignmentSubmissionTotalPages > 1 ? (
                      <div className="flex justify-center items-center gap-2 mt-6">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAssignmentSubmissionPageChange(assignmentSubmissionPage - 1)}
                          disabled={assignmentSubmissionPage === 1}
                        >
                          Previous
                        </Button>
                        
                        <span className="text-sm text-gray-600 dark:text-muted-foreground">
                          Page {assignmentSubmissionPage} of {assignmentSubmissionTotalPages}
                        </span>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAssignmentSubmissionPageChange(assignmentSubmissionPage + 1)}
                          disabled={assignmentSubmissionPage === assignmentSubmissionTotalPages}
                        >
                          Next
                        </Button>
                      </div>
                    ) : null;
                  })()}

                  {(() => {
                    const assignmentSubmissions = 
                      assignmentSubmissionsResponse?.data?.data?.items || 
                      assignmentSubmissionsResponse?.data?.items || 
                      [];
                    return assignmentSubmissions.length > 0 ? (
                      <div className="text-sm text-gray-500 dark:text-muted-foreground mt-4">
                        Showing {assignmentSubmissions.length} of {assignmentSubmissionsResponse?.data?.data?.total || 0} assignment submissions
                      </div>
                    ) : null;
                  })()}
                </>
              )}
            </>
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
