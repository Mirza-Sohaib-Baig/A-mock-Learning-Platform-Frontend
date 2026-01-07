"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Exam } from "@/types/exam";
import { format } from "date-fns";
import { Calendar, Clock, Edit, Loader2, Users } from "lucide-react";
import { ExamStatusBadge } from "./exam-status-badge";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

interface ExamCardProps {
  exam: Exam;
  onEdit?: (exam: Exam) => void;
  onDuplicate?: (exam: Exam) => void;
  onDelete?: (exam: Exam) => void;
  isDeleting?: boolean;
  isDuplicating?: boolean;
}

export function ExamCard({
  exam,
  onEdit,
  onDuplicate,
  onDelete,
  isDeleting = false,
  isDuplicating = false,
}: ExamCardProps) {
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const canUpdate = hasWhoamiPermission(whoamiUser, "Assessments", "Assessment", "Update", selectedRoleId);
  const canDelete = hasWhoamiPermission(whoamiUser, "Assessments", "Assessment", "Delete", selectedRoleId);
  const canCreate = hasWhoamiPermission(whoamiUser, "Assessments", "Assessment", "Create", selectedRoleId);
  const formatDuration = (minutes: number) => {
    if (minutes < 60) {
      return `${minutes} minutes`;
    }
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0
      ? `${hours}h ${remainingMinutes}m`
      : `${hours} hour${hours > 1 ? "s" : ""}`;
  };

  const isAnyActionLoading = isDeleting || isDuplicating;

  return (
    <Card className="w-full border border-gray-200 rounded-lg bg-white shadow-none py-0">
      <CardContent className="p-0">
        {/* 3-Column Layout with Full-Height Separators */}
        <div className="flex flex-col lg:flex-row min-h-[127px]">
          {/* Column 1: Title, Course, Instructor */}
          <div className="flex-1 p-6 space-y-4 border-r border-gray-200">
            <div className="flex justify-between items-start">
              <h3 className="text-sm font-semibold text-gray-900 mb-1">
                {exam.title}
              </h3>
              <ExamStatusBadge status={exam.status} />
            </div>
            <p className="text-xs text-gray-500 mb-2">
              {exam.course.name} ({exam.course.code})
            </p>
            <div className="text-xs">
              <span className="font-medium text-gray-900">Instructor:</span>{" "}
              <span className="text-gray-500">{exam.instructor.name}</span>
            </div>
            {/* Bottom row with time, submissions, and date */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4 flex-shrink-0" />
                <span>{formatDuration(exam.duration)}</span>
              </div>

              <div className="flex items-center gap-1">
                <Users className="h-4 w-4 flex-shrink-0" />
                <span>
                  {exam.submissions.submitted}/{exam.submissions.total}{" "}
                  Submitted
                </span>
              </div>

              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">
                  {format(exam.scheduledAt, "dd-MM-yyyy 'at' hh:mm a")}
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Statistics */}
          <div className="flex-1 p-6 border-r border-gray-200 flex items-center">
            <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-xs w-full">
              <div>
                <span className="text-gray-500">Total marks:</span>{" "}
                <span className="font-medium text-gray-900">
                  {exam.totalMarks}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Passing Marks:</span>{" "}
                <span className="font-medium text-gray-900">
                  {exam.passingMarks}
                </span>
              </div>
              <div>
                <span className="text-gray-500">Type:</span>{" "}
                <span className="font-medium text-gray-900">{exam.type}</span>
              </div>
              <div>
                <span className="text-gray-500">Questions:</span>{" "}
                <span className="font-medium text-gray-900">
                  {exam.questions}
                </span>
              </div>
            </div>
          </div>

          {/* Column 3: Edit Button and Action Buttons */}
          <div className="flex-1 p-6 flex flex-col justify-between">
            {canUpdate && (
              <div className="flex justify-end">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit?.(exam)}
                  className="text-gray-600 hover:text-gray-900 h-8 px-2"
                  disabled={isAnyActionLoading}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  <span className="text-xs">Edit</span>
                </Button>
              </div>
            )}

            <div className="flex gap-2 mt-4 lg:mt-0">
              {canCreate && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onDuplicate?.(exam)}
                  className="px-4 flex-1"
                  disabled={isAnyActionLoading}
                >
                  {isDuplicating ? (
                    <>
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                      <span className="text-xs">Duplicating...</span>
                    </>
                  ) : (
                    <span className="text-xs">Duplicate</span>
                  )}
                </Button>
              )}

              {canDelete && (
                <Button
                  size="sm"
                  onClick={() => onDelete?.(exam)}
                  className={`bg-red-50 text-red-600 hover:bg-red-100 border-red-200 ${canCreate ? 'flex-1' : 'w-full'}`}
                  disabled={isAnyActionLoading}
                >
                  {isDeleting ? (
                    <>
                      <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                      <span className="text-xs">Deleting...</span>
                    </>
                  ) : (
                    <span className="text-xs">Delete</span>
                  )}
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

