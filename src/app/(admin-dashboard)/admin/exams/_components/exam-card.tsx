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
  onCreatePostAssessment?: (exam: Exam) => void;
  onDelete?: (exam: Exam) => void;
  isDeleting?: boolean;
  isDuplicating?: boolean;
  isCreatingPostAssessment?: boolean;
}

export function ExamCard({
  exam,
  onEdit,
  onDuplicate,
  onCreatePostAssessment,
  onDelete,
  isDeleting = false,
  isDuplicating = false,
  isCreatingPostAssessment = false,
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

  const formatExamCategory = (category?: string): string => {
    if (!category) return "N/A";
    
    // Convert snake_case to Title Case
    return category
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };

  const formatExamSubtype = (subtype?: string | null): string => {
    if (!subtype) return "";
    
    // Convert snake_case to Title Case
    return subtype
      .split('_')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  };



  const isAnyActionLoading = isDeleting || isDuplicating || isCreatingPostAssessment;
  
  // Rely on backend API response: canGeneratePostAssessment flag
  // - true: Pre-assessment that can generate post-assessment (show "Create Post Assessment")
  // - false: Pre-assessment that already has a post-assessment OR post-assessments (hide duplicate button)
  // - undefined: Other exams (show "Duplicate")
  const canCreatePostAssessment = exam.canGeneratePostAssessment === true;
  
  // Hide duplicate/create post assessment button if:
  // 1. It's a post-assessment, OR
  // 2. It's a pre-assessment with canGeneratePostAssessment === false (post-assessment already exists)
  const shouldHideDuplicateButton = 
    exam.examCategory === "post_assessment" || 
    (exam.examCategory === "pre_assessment" && exam.canGeneratePostAssessment === false);

  return (
    <Card className="w-full border border-gray-200 dark:border-border rounded-lg bg-white dark:bg-card shadow-none py-0">
      <CardContent className="p-0">
        {/* 3-Column Layout with Full-Height Separators */}
        <div className="flex flex-col lg:flex-row min-h-[127px]">
          {/* Column 1: Title, Course, Instructor */}
          <div className="flex-1 p-6 space-y-4 border-r border-gray-200 dark:border-border">
            <div className="flex justify-between items-start">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-foreground mb-1">
                {exam.title}
              </h3>
              <ExamStatusBadge status={exam.status} />
            </div>
            <p className="text-xs text-gray-500 dark:text-muted-foreground mb-2">
              {exam.course.name} ({exam.course.code})
            </p>
            <div className="text-xs">
              <span className="font-medium text-gray-900 dark:text-foreground">Instructor:</span>{" "}
              <span className="text-gray-500 dark:text-muted-foreground">{exam.instructor.name}</span>
            </div>
            {/* Bottom row with time, submissions, and date */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-muted-foreground">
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
          <div className="flex-1 p-6 border-r border-gray-200 dark:border-border flex items-center">
            <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-xs w-full">
              <div>
                <span className="text-gray-500 dark:text-muted-foreground">
                  Assessment Category:
                </span>{" "}
                <span className="font-medium text-gray-900 dark:text-foreground">
                  {formatExamCategory(exam.examCategory)}
                </span>
              </div>
              
              {/* Show Assessment Type (Subtype) only if it exists and is not pre/post assessment */}
              {exam.examSubtype && 
               exam.examCategory !== "pre_assessment" && 
               exam.examCategory !== "post_assessment" && (
                <div>
                  <span className="text-gray-500 dark:text-muted-foreground">
                    Assessment Type:
                  </span>{" "}
                  <span className="font-medium text-gray-900 dark:text-foreground">
                    {formatExamSubtype(exam.examSubtype)}
                  </span>
                </div>
              )}

              <div>
                <span className="text-gray-500 dark:text-muted-foreground">Total marks:</span>{" "}
                <span className="font-medium text-gray-900 dark:text-foreground">
                  {exam.totalMarks}
                </span>
              </div>
              <div>
                <span className="text-gray-500 dark:text-muted-foreground">Passing Marks:</span>{" "}
                <span className="font-medium text-gray-900 dark:text-foreground">
                  {exam.passingMarks}
                </span>
              </div>
              <div>
                <span className="text-gray-500 dark:text-muted-foreground">Questions:</span>{" "}
                <span className="font-medium text-gray-900 dark:text-foreground">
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
                  className="text-gray-600 dark:text-muted-foreground hover:text-gray-900 dark:hover:text-foreground h-8 px-2"
                  disabled={isAnyActionLoading}
                >
                  <Edit className="h-3 w-3 mr-1" />
                  <span className="text-xs">Edit</span>
                </Button>
              </div>
            )}

            <div className="flex gap-2 mt-4 lg:mt-0">
              {/* Hide duplicate/create post assessment button based on backend flag and Create permission */}
              {!shouldHideDuplicateButton && canCreate && (
                <>
                  {canCreatePostAssessment ? (
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onCreatePostAssessment?.(exam)}
                      className="px-4 flex-1"
                      disabled={isAnyActionLoading}
                    >
                      {isCreatingPostAssessment ? (
                        <>
                          <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                          <span className="text-xs">Creating...</span>
                        </>
                      ) : (
                        <span className="text-xs">Create Post Assessment</span>
                      )}
                    </Button>
                  ) : (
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
                </>
              )}

              {canDelete && (
                <Button
                  size="sm"
                  onClick={() => onDelete?.(exam)}
                  className={`bg-red-50 text-red-600 hover:bg-red-100 border-red-200 ${shouldHideDuplicateButton || !canCreate ? 'w-full' : 'flex-1'}`}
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
