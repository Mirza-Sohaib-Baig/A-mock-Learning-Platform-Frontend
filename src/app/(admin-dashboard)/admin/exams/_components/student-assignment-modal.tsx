"use client";

import { Badge } from "@/components/ui/badge";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Exam } from "@/types/exam";
import { Calendar, Clock, Search, Users } from "lucide-react";
import { useState } from "react";

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  course?: string;
}

interface StudentAssignmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedExams: Exam[];
  onAssign: (examIds: string[], studentIds: string[], assignmentDate?: string) => void;
  isLoading?: boolean;
}

// Mock students data - in real implementation, this would come from an API
const mockStudents: Student[] = [
  { id: "1", firstName: "John", lastName: "Doe", email: "john.doe@example.com", course: "Mathematics 101" },
  { id: "2", firstName: "Jane", lastName: "Smith", email: "jane.smith@example.com", course: "Physics 201" },
  { id: "3", firstName: "Mike", lastName: "Johnson", email: "mike.johnson@example.com", course: "Mathematics 101" },
  { id: "4", firstName: "Sarah", lastName: "Wilson", email: "sarah.wilson@example.com", course: "Chemistry 301" },
  { id: "5", firstName: "David", lastName: "Brown", email: "david.brown@example.com", course: "Physics 201" },
  { id: "6", firstName: "Emily", lastName: "Davis", email: "emily.davis@example.com", course: "Mathematics 101" },
];

export function StudentAssignmentModal({
  open,
  onOpenChange,
  selectedExams,
  onAssign,
  isLoading = false,
}: StudentAssignmentModalProps) {
  const [selectedStudents, setSelectedStudents] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [assignmentDate, setAssignmentDate] = useState("");
  const [allStudentsSelected, setAllStudentsSelected] = useState(false);

  // Filter students based on search query
  const filteredStudents = mockStudents.filter(student =>
    `${student.firstName} ${student.lastName}`.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.course?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectStudent = (studentId: string) => {
    setSelectedStudents(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    );
  };

  const handleSelectAllStudents = (selected: boolean) => {
    if (selected) {
      setSelectedStudents(filteredStudents.map(student => student.id));
      setAllStudentsSelected(true);
    } else {
      setSelectedStudents([]);
      setAllStudentsSelected(false);
    }
  };

  const handleAssign = () => {
    if (selectedStudents.length === 0) {
      return;
    }

    const examIds = selectedExams.map(exam => exam.id);
    onAssign(examIds, selectedStudents, assignmentDate || undefined);
  };

  const handleClose = () => {
    setSelectedStudents([]);
    setSearchQuery("");
    setAssignmentDate("");
    setAllStudentsSelected(false);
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
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Assign Exams to Students
          </DialogTitle>
          <DialogDescription>
            Assign the selected exams to specific students. You can set an assignment date for scheduling.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Selected Exams Summary */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Selected Exams ({selectedExams.length})</Label>
            <div className="flex flex-wrap gap-2">
              {selectedExams.map((exam) => (
                <Badge key={exam.id} variant="outline" className="text-xs">
                  {exam.title} ({formatExamType(exam.type)})
                </Badge>
              ))}
            </div>
          </div>

          {/* Assignment Date */}
          <div className="space-y-2">
            <Label htmlFor="assignment-date" className="text-sm font-medium">
              Assignment Date (Optional)
            </Label>
            <Input
              id="assignment-date"
              type="datetime-local"
              value={assignmentDate}
              onChange={(e) => setAssignmentDate(e.target.value)}
              placeholder="Select assignment date and time"
            />
          </div>

          {/* Student Selection */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-medium flex items-center gap-2">
                <Users className="h-4 w-4" />
                Select Students ({selectedStudents.length} selected)
              </Label>
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={allStudentsSelected && filteredStudents.length > 0}
                  onCheckedChange={handleSelectAllStudents}
                />
                <span className="text-xs text-gray-600">Select All</span>
              </div>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
              <Input
                placeholder="Search students by name, email, or course..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* Students List */}
            <ScrollArea className="h-64 border rounded-md">
              <div className="p-2 space-y-1">
                {filteredStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center gap-3 p-2 hover:bg-gray-50 rounded cursor-pointer"
                    onClick={() => handleSelectStudent(student.id)}
                  >
                    <Checkbox
                      checked={selectedStudents.includes(student.id)}
                      onChange={() => {}} // Handled by parent div click
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-900">
                        {student.firstName} {student.lastName}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {student.email}
                      </div>
                      {student.course && (
                        <div className="text-xs text-blue-600">
                          {student.course}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                
                {filteredStudents.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <Users className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <div className="text-sm">No students found</div>
                    <div className="text-xs text-gray-400">Try adjusting your search</div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={handleClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button 
            onClick={handleAssign} 
            disabled={selectedStudents.length === 0 || isLoading}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
          >
            {isLoading ? (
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
