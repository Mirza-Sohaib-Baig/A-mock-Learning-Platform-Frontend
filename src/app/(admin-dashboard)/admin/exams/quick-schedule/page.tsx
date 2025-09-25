"use client";

import { Header } from "@/app/(dashboard)/_components/header";
import { Button } from "@/components/ui/button";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useExams } from "@/hooks/use-exams";
import { convertApiExamToFrontend } from "@/types/exam";
import { PaginationInfo } from "@/types/user";
import { ArrowLeft, Calendar } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ExamSelectionTable } from "../_components/exam-selection-table";
import { StudentAssignmentModal } from "../_components/student-assignment-modal";
import { QuickScheduleFilters } from "./_components/quick-schedule-filters";
import { QuickSchedulePagination } from "./_components/quick-schedule-pagination";

export default function QuickSchedulePage() {
  const [selectedExams, setSelectedExams] = useState<string[]>([]);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [isAssigningExams, setIsAssigningExams] = useState(false);
  const router = useRouter();

  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 3000);

  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 50, // Show more exams for selection
  });

  // API hooks
  const { data: examsResponse, isLoading, error, refetch } = useExams({
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue,
  });

  // Update pagination when data changes
  useEffect(() => {
    if (examsResponse?.data) {
      setPagination((prev) => ({
        ...prev,
        totalEntries: examsResponse.data.total || 0,
        totalPages: examsResponse.data.totalPages || 1,
        currentPage: examsResponse.data.page || 1,
      }));
    }
  }, [examsResponse]);

  // Reset to first page when search changes
  useEffect(() => {
    setPagination((prev) => ({ ...prev, currentPage: 1 }));
  }, [debouncedValue]);

  const handleSelectExam = (examId: string) => {
    setSelectedExams(prev =>
      prev.includes(examId)
        ? prev.filter(id => id !== examId)
        : [...prev, examId]
    );
  };

  const handleSelectAllExams = (selected: boolean) => {
    if (selected) {
      setSelectedExams(exams.map(exam => exam.id));
    } else {
      setSelectedExams([]);
    }
  };

  const handleProceedToStudents = () => {
    if (selectedExams.length === 0) {
      return;
    }
    setShowStudentModal(true);
  };

  const handleAssignExams = async (examIds: string[], studentIds: string[], assignmentDate?: string) => {
    setIsAssigningExams(true);
    try {
      // TODO: Implement the actual API call to assign exams to students
      // This will be implemented when the bulk assign API is ready
      console.log("Assigning exams:", {
        examIds,
        studentIds,
        assignmentDate,
      });
      
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // For now, just show success message
      alert(`Successfully assigned ${examIds.length} exam(s) to ${studentIds.length} student(s)!`);
      
      // Close modal and reset selection
      setShowStudentModal(false);
      setSelectedExams([]);
      
    } catch (error) {
      console.error("Failed to assign exams:", error);
      alert("Failed to assign exams. Please try again.");
    } finally {
      setIsAssigningExams(false);
    }
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination((prev) => ({ ...prev, ...newPagination }));
  };

  const handleBackToExams = () => {
    router.push("/admin/exams");
  };

  // Convert API data to frontend format
  const exams = examsResponse?.data?.items?.map(convertApiExamToFrontend) || [];
  const selectedExamsData = exams.filter(exam => selectedExams.includes(exam.id));

  if (error) {
    return (
      <>
        <Header>
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToExams}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Exams
            </Button>
            <div>
              <h5 className="font-semibold text-base text-black">Quick Schedule Exams</h5>
            </div>
          </div>
        </Header>
        <div className="p-6 bg-gray-50">
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Failed to load exams. Please try again.</div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Header>
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBackToExams}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Exams
          </Button>
          <div>
            <h5 className="font-semibold text-base text-black">Quick Schedule Exams</h5>
          </div>
        </div>
      </Header>
      
      <div className="p-6 bg-gray-50">
        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Calendar className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900 mb-1">Quick Schedule Instructions</h3>
              <p className="text-sm text-blue-700">
                Select one or more exams from the table below, then click "Assign to Students" to assign them to specific students. 
                You can search for exams by name and use the checkboxes to select multiple exams at once.
              </p>
            </div>
          </div>
        </div>

        <QuickScheduleFilters
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          selectedExamsCount={selectedExams.length}
          onAssignToStudents={handleProceedToStudents}
        />

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Loading exams...</div>
          </div>
        ) : exams.length === 0 ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">
              {searchValue 
                ? "No exams match your search criteria." 
                : "No exams available for scheduling. Create exams first to use Quick Schedule."}
            </div>
          </div>
        ) : (
          <>
            <ExamSelectionTable
              exams={exams}
              selectedExams={selectedExams}
              onSelectExam={handleSelectExam}
              onSelectAll={handleSelectAllExams}
            />

            <QuickSchedulePagination
              pagination={pagination}
              onPaginationChange={handlePaginationChange}
            />
          </>
        )}
      </div>

      {/* Student Assignment Modal */}
      <StudentAssignmentModal
        open={showStudentModal}
        onOpenChange={setShowStudentModal}
        selectedExams={selectedExamsData}
        onAssign={handleAssignExams}
        isLoading={isAssigningExams}
      />
    </>
  );
}
