"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useDebouncedSearch } from "@/hooks/use-debounced-search";
import { useEligibleStudents } from "@/hooks/use-eligible-students";
import { useBulkAssignExams } from "@/hooks/use-exam-assignment";
import { Exam } from "@/types/exam";
import { PaginationInfo } from "@/types/user";
import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Clock,
  Search,
  Users
} from "lucide-react";
import { useEffect, useState } from "react";

interface StudentAssignmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedExams: Exam[];
  onAssign: (examIds: string[], studentIds: string[]) => void;
  isLoading?: boolean;
}

export function StudentAssignmentModal({
  open,
  onOpenChange,
  selectedExams,
  onAssign,
  isLoading = false,
}: StudentAssignmentModalProps) {
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [allStudentsSelected, setAllStudentsSelected] = useState(false);
  const [pagination, setPagination] = useState<PaginationInfo>({
    currentPage: 1,
    totalPages: 1,
    totalEntries: 0,
    entriesPerPage: 10,
  });

  // Use debounced search hook
  const { searchValue, debouncedValue, setSearchValue } = useDebouncedSearch("", 1000);

  // Fetch eligible students for the selected exams
  const examIds = selectedExams.map(exam => exam.id);
  const { 
    data: eligibleStudentsData, 
    isLoading: usersLoading, 
    error: usersError 
  } = useEligibleStudents({
    examIds,
    page: pagination.currentPage,
    limit: pagination.entriesPerPage,
    search: debouncedValue,
    enabled: open
  });

  // Bulk assign exams mutation
  const bulkAssignMutation = useBulkAssignExams();

  // Process eligible students data (server-side pagination)
  const eligibleStudents = eligibleStudentsData?.eligibleStudents || [];
  const serverPagination = eligibleStudentsData?.pagination;
  const summary = eligibleStudentsData?.summary;

  // Update pagination when data changes
  useEffect(() => {
    if (serverPagination) {
      setPagination(prev => ({
        ...prev,
        totalEntries: serverPagination.total,
        totalPages: serverPagination.totalPages,
        currentPage: serverPagination.page,
        entriesPerPage: serverPagination.limit,
      }));
    }
  }, [serverPagination]);

  // Reset to first page when search changes
  useEffect(() => {
    setPagination(prev => ({ ...prev, currentPage: 1 }));
  }, [debouncedValue]);

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAllStudents = (selected: boolean) => {
    if (selected) {
      setSelectedStudents(eligibleStudents.map(student => student.userId));
      setAllStudentsSelected(true);
    } else {
      setSelectedStudents([]);
      setAllStudentsSelected(false);
    }
  };

  const handlePaginationChange = (newPagination: Partial<PaginationInfo>) => {
    setPagination(prev => ({ ...prev, ...newPagination }));
  };

  const handleAssign = async () => {
    if (selectedStudents.length === 0) {
      return;
    }

    try {
      // Prepare the bulk assign request
      const request = {
        studentIds: selectedStudents,
        exams: selectedExams.map(exam => ({
          examId: exam.id,
          // Optional: Add timeslotId and notes if needed
          // timeslotId: "some-timeslot-id",
          // notes: "Assignment from Quick Schedule"
        }))
      };

      // Call the bulk assign API
      await bulkAssignMutation.mutateAsync(request);
      
      // Close the modal on success
      handleClose();
    } catch (error) {
      console.error("Failed to assign exams:", error);
      // Error handling is done in the mutation's onError callback
    }
  };

  const handleClose = () => {
    setSelectedStudents([]);
    setSearchValue("");
    setAllStudentsSelected(false);
    setPagination(prev => ({ ...prev, currentPage: 1 }));
    onOpenChange(false);
  };

  const formatExamType = (type: string) => {
    switch (type.toLowerCase()) {
      case 'practice_assignment':
        return 'Practice Assignment';
      case 'proctored':
        return 'Proctored';
      case 'practicum':
        return 'Practicum';
      default:
        return type;
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="w-[70vw] max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Assign Exams to Students
          </DialogTitle>
          <DialogDescription>
            Assign the selected exams to specific students. Search and select students from the list below.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 overflow-y-auto max-h-[calc(95vh-200px)] pr-2">

          {/* Student Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Select Students ({selectedStudents.length} selected)
              </Label>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={allStudentsSelected && eligibleStudents.length > 0}
                  onCheckedChange={handleSelectAllStudents}
                />
                <span className="text-xs text-gray-600">Select All</span>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search students by name or email..."
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Students Table */}
            <div className="border border-[#E4E4E4] dark:border-border rounded-[10px] bg-white dark:bg-card max-h-96 overflow-y-auto">
              <Table>
                <TableHeader className="sticky top-0 bg-white dark:bg-card z-10">
                  <TableRow className="border-b border-[#E4E4E4]">
                    <TableHead className="w-12 pl-4">
                      <Checkbox
                        checked={allStudentsSelected && eligibleStudents.length > 0}
                        onCheckedChange={handleSelectAllStudents}
                      />
                    </TableHead>
                    <TableHead className="text-[#989898] text-xs font-medium">
                      Name
                    </TableHead>
                    <TableHead className="text-[#989898] text-xs font-medium">
                      Email
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {usersLoading ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        <div className="text-sm text-gray-500">Loading students...</div>
                      </TableCell>
                    </TableRow>
                  ) : usersError ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        <div className="text-sm text-red-500">Failed to load students. Please try again.</div>
                      </TableCell>
                    </TableRow>
                  ) : eligibleStudents.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8">
                        <div className="flex flex-col items-center justify-center text-gray-500">
                          <Users className="h-8 w-8 mb-2 opacity-50" />
                          <div className="text-sm">No eligible students found</div>
                          <div className="text-xs text-gray-400">
                            No students are eligible for the selected exams
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    eligibleStudents.map((student) => (
                      <TableRow
                        key={student.userId}
                        className="border-b border-[#E4E4E4] last:border-b-0 hover:bg-gray-50 cursor-pointer"
                        onClick={() => handleSelectStudent(student.userId)}
                      >
                        <TableCell className="pl-4">
                          <Checkbox
                            checked={selectedStudents.includes(student.userId)}
                            onCheckedChange={() => handleSelectStudent(student.userId)}
                          />
                        </TableCell>
                        <TableCell className="text-[#333] text-xs font-medium leading-[13px]">
                          {`${student.firstName} ${student.lastName}`.trim()}
                        </TableCell>
                        <TableCell className="text-[#333] text-xs font-medium">
                          {student.email}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            {pagination.totalPages >= 1 && (
              <div className="flex items-center justify-between py-4">
                {/* Entries per page selector */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#333]">No. of entries</span>
                  <Select
                    value={pagination.entriesPerPage.toString()}
                    onValueChange={(value) =>
                      handlePaginationChange({ entriesPerPage: parseInt(value) })
                    }
                  >
                    <SelectTrigger className="h-[26px] bg-[#F5F5F5] border-[#F5F6FB] text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="25">25</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Page navigation */}
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handlePaginationChange({ currentPage: 1 })}
                      disabled={pagination.currentPage === 1}
                      className="h-[18px] w-5 p-0"
                    >
                      <ChevronsLeft className="h-3 w-3 text-[#898F9B]" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handlePaginationChange({
                          currentPage: Math.max(1, pagination.currentPage - 1),
                        })
                      }
                      disabled={pagination.currentPage === 1}
                      className="h-[18px] w-5 p-0"
                    >
                      <ChevronLeft className="h-3 w-3 text-[#898F9B]" />
                    </Button>
                  </div>

                  <span className="text-xs text-[#333] px-4">
                    Page {pagination.currentPage} of {pagination.totalPages}
                  </span>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handlePaginationChange({
                          currentPage: Math.min(
                            pagination.totalPages,
                            pagination.currentPage + 1
                          ),
                        })
                      }
                      disabled={pagination.currentPage === pagination.totalPages}
                      className="h-[18px] w-5 p-0"
                    >
                      <ChevronRight className="h-3 w-3 text-transparent bg-gradient-to-r from-[#155BE9] to-[#BD23EF] bg-clip-text" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        handlePaginationChange({ currentPage: pagination.totalPages })
                      }
                      disabled={pagination.currentPage === pagination.totalPages}
                      className="h-[18px] w-5 p-0"
                    >
                      <ChevronsRight className="h-3 w-3 text-transparent bg-gradient-to-r from-[#155BE9] to-[#BD23EF] bg-clip-text" />
                    </Button>
                  </div>
                </div>

                {/* Entries count */}
                <div className="text-xs text-[#333]">
                  Showing {((pagination.currentPage - 1) * pagination.entriesPerPage) + 1}-{Math.min(pagination.currentPage * pagination.entriesPerPage, pagination.totalEntries)} of {pagination.totalEntries} entries
                </div>
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={bulkAssignMutation.isPending}>
            Cancel
          </Button>
          <Button 
            onClick={handleAssign} 
            disabled={selectedStudents.length === 0 || bulkAssignMutation.isPending}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
          >
            {bulkAssignMutation.isPending ? (
              <>
                <Clock className="h-4 w-4 mr-2 animate-spin" />
                Assigning...
              </>
            ) : (
              `Assign to ${selectedStudents.length} Student${selectedStudents.length !== 1 ? 's' : ''}`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
