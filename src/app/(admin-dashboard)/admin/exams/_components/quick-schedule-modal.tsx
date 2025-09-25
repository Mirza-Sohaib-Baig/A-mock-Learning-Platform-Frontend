"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Exam } from "@/types/exam";
import { ArrowRight, Calendar, Users } from "lucide-react";
import { useState } from "react";
import { ExamSelectionTable } from "./exam-selection-table";
import { StudentAssignmentModal } from "./student-assignment-modal";

interface QuickScheduleModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exams: Exam[];
  onAssign: (examIds: string[], studentIds: string[], assignmentDate?: string) => void;
  isLoading?: boolean;
}

export function QuickScheduleModal({
  open,
  onOpenChange,
  exams,
  onAssign,
  isLoading = false,
}: QuickScheduleModalProps) {
  const [selectedExams, setSelectedExams] = useState<string[]>([]);
  const [showStudentModal, setShowStudentModal] = useState(false);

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

  const handleAssign = (examIds: string[], studentIds: string[], assignmentDate?: string) => {
    onAssign(examIds, studentIds, assignmentDate);
    // Close both modals after assignment
    setShowStudentModal(false);
    handleClose();
  };

  const handleClose = () => {
    setSelectedExams([]);
    setShowStudentModal(false);
    onOpenChange(false);
  };

  const selectedExamsData = exams.filter(exam => selectedExams.includes(exam.id));

  return (
    <>
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className="max-w-5xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Quick Schedule Exams
            </DialogTitle>
            <DialogDescription>
              Select exams from the list below to assign them to students. You can select multiple exams at once.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            {/* Selection Summary */}
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">
                  {selectedExams.length} of {exams.length} exams selected
                </span>
                {selectedExams.length > 0 && (
                  <span className="text-xs text-gray-500">
                    ({selectedExams.length} exam{selectedExams.length !== 1 ? 's' : ''} ready for assignment)
                  </span>
                )}
              </div>
              {selectedExams.length > 0 && (
                <Button
                  onClick={handleProceedToStudents}
                  size="sm"
                  className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
                >
                  <Users className="h-4 w-4 mr-2" />
                  Assign to Students
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              )}
            </div>

            {/* Exams Table */}
            <ExamSelectionTable
              exams={exams}
              selectedExams={selectedExams}
              onSelectExam={handleSelectExam}
              onSelectAll={handleSelectAllExams}
            />
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={handleClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button 
              onClick={handleProceedToStudents} 
              disabled={selectedExams.length === 0 || isLoading}
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
            >
              {isLoading ? (
                "Processing..."
              ) : (
                <>
                  <Users className="h-4 w-4 mr-2" />
                  Assign to Students ({selectedExams.length})
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Student Assignment Modal */}
      <StudentAssignmentModal
        open={showStudentModal}
        onOpenChange={setShowStudentModal}
        selectedExams={selectedExamsData}
        onAssign={handleAssign}
        isLoading={isLoading}
      />
    </>
  );
}
