"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { RQResilienceAssessment } from "@/types/rq-resilience";
import { format } from "date-fns";
import { Calendar, Edit, FileText, Loader2 } from "lucide-react";

interface RQAssessmentCardProps {
  assessment: RQResilienceAssessment;
  onEdit?: (assessment: RQResilienceAssessment) => void;
  onAssign?: (assessment: RQResilienceAssessment) => void;
  onDelete?: (assessment: RQResilienceAssessment) => void;
  isDeleting?: boolean;
}

export function RQAssessmentCard({
  assessment,
  onEdit,
  onAssign,
  onDelete,
  isDeleting = false,
}: RQAssessmentCardProps) {
  const totalQuestions =
    assessment.sections?.reduce(
      (total, section) => total + (section.questions?.length || 0),
      0
    ) || 0;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "published":
        return "bg-green-100 text-green-700";
      case "draft":
        return "bg-gray-100 text-gray-700";
      case "archived":
        return "bg-red-100 text-red-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <Card className="w-full border border-gray-200 dark:border-border rounded-lg bg-white dark:bg-card shadow-none py-0">
      <CardContent className="p-0">
        {/* 3-Column Layout */}
        <div className="flex flex-col lg:flex-row min-h-[127px]">
          {/* Column 1: Title and Info */}
          <div className="flex-1 p-6 space-y-4 border-r border-gray-200 dark:border-border">
            <div className="flex justify-between items-start">
              <h3 className="text-sm font-semibold text-gray-900 dark:text-foreground mb-1">
                {assessment.title}
              </h3>
              <Badge
                variant="secondary"
                className={`${getStatusColor(
                  assessment.status
                )} capitalize text-xs`}
              >
                {assessment.status}
              </Badge>
            </div>
            {assessment.description && (
              <p className="text-xs text-gray-500 dark:text-muted-foreground line-clamp-2">
                {assessment.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-4 text-xs text-gray-500 dark:text-muted-foreground">
              <div className="flex items-center gap-1">
                <FileText className="h-4 w-4 flex-shrink-0" />
                <span>
                  {assessment.sections?.length || 0} Sections, {totalQuestions}{" "}
                  Questions
                </span>
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4 flex-shrink-0" />
                <span className="whitespace-nowrap">
                  {format(new Date(assessment.createdAt), "dd-MM-yyyy")}
                </span>
              </div>
            </div>
          </div>

          {/* Column 2: Stats */}
          <div className="flex-1 p-6 border-r border-gray-200 dark:border-border flex items-center">
            <div className="grid grid-cols-2 gap-x-2 gap-y-3 text-xs w-full">
              <div>
                <span className="text-gray-500 dark:text-muted-foreground">Sections:</span>{" "}
                <span className="font-medium text-gray-900 dark:text-foreground">
                  {assessment.sections?.length || 0}
                </span>
              </div>
              <div>
                <span className="text-gray-500 dark:text-muted-foreground">Questions:</span>{" "}
                <span className="font-medium text-gray-900 dark:text-foreground">
                  {totalQuestions}
                </span>
              </div>
              <div>
                <span className="text-gray-500 dark:text-muted-foreground">Status:</span>{" "}
                <span className="font-medium text-gray-900 dark:text-foreground capitalize">
                  {assessment.status}
                </span>
              </div>
              <div>
                <span className="text-gray-500 dark:text-muted-foreground">Active:</span>{" "}
                <span className="font-medium text-gray-900 dark:text-foreground">
                  {assessment.isActive ? "Yes" : "No"}
                </span>
              </div>
            </div>
          </div>

          {/* Column 3: Actions */}
          <div className="flex-1 p-6 flex flex-col justify-between">
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit?.(assessment)}
                className="text-gray-600 dark:text-muted-foreground hover:text-gray-900 dark:hover:text-foreground h-8 px-2"
                disabled={isDeleting}
              >
                <Edit className="h-3 w-3 mr-1" />
                <span className="text-xs">Edit</span>
              </Button>
            </div>

            <div className="flex gap-2 mt-4 lg:mt-0">
              <Button
                variant="default"
                size="sm"
                onClick={() => onAssign?.(assessment)}
                className="px-4 flex-1"
                disabled={isDeleting || assessment.status !== "published"}
              >
                <span className="text-xs">Assign</span>
              </Button>

              <Button
                size="sm"
                onClick={() => onDelete?.(assessment)}
                className="bg-red-50 text-red-600 hover:bg-red-100 border-red-200 flex-1"
                disabled={isDeleting}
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
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
