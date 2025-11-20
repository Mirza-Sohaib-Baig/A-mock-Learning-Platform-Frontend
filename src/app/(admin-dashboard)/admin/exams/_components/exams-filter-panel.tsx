"use client";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

interface ExamsFilterPanelProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filters: {
    examType?: string;
    assessmentType?: string;
    status?: string;
  };
  onFiltersChange: (filters: {
    examType?: string;
    assessmentType?: string;
    status?: string;
  }) => void;
  onClearFilters: () => void;
}

export function ExamsFilterPanel({
  open,
  onOpenChange,
  filters,
  onFiltersChange,
  onClearFilters,
}: ExamsFilterPanelProps) {
  const hasActiveFilters = filters.examType || filters.assessmentType || filters.status;

  const handleExamTypeChange = (value: string) => {
    if (value === "all") {
      onFiltersChange({
        ...filters,
        examType: undefined,
      });
    } else {
      onFiltersChange({
        ...filters,
        examType: value,
        assessmentType: undefined, // Clear assessment type when exam type is selected
      });
    }
  };

  const handleAssessmentTypeChange = (value: string) => {
    if (value === "all") {
      onFiltersChange({
        ...filters,
        assessmentType: undefined,
      });
    } else {
      onFiltersChange({
        ...filters,
        assessmentType: value,
        examType: undefined, // Clear exam type when assessment type is selected
      });
    }
  };

  const handleStatusChange = (value: string) => {
    if (value === "all") {
      onFiltersChange({
        ...filters,
        status: undefined,
      });
    } else {
      onFiltersChange({
        ...filters,
        status: value,
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:w-[400px] flex flex-col p-0">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="px-6 pt-6 pb-4 border-b">
            <SheetTitle className="text-lg font-semibold text-gray-900">
              Filter Assessments
            </SheetTitle>
          </div>

          {/* Filters Content */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* Exam Type Filter */}
            <div className="space-y-3">
              <Label htmlFor="exam-type" className="text-sm font-semibold text-gray-900">
                Exam Type
              </Label>
              <Select
                value={filters.examType || "all"}
                onValueChange={handleExamTypeChange}
                disabled={!!filters.assessmentType}
              >
                <SelectTrigger 
                  id="exam-type" 
                  className="w-full h-10"
                  disabled={!!filters.assessmentType}
                >
                  <SelectValue placeholder="Select exam type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Exam Types</SelectItem>
                  <SelectItem value="practicum">Practicum</SelectItem>
                  <SelectItem value="proctored">Proctored</SelectItem>
                  <SelectItem value="practice_assignment">Practice Assignment</SelectItem>
                </SelectContent>
              </Select>
              {filters.assessmentType && (
                <p className="text-xs text-gray-400 mt-1.5">
                  Disabled when Assessment Type is selected
                </p>
              )}
            </div>

            {/* Assessment Type Filter */}
            <div className="space-y-3">
              <Label htmlFor="assessment-type" className="text-sm font-semibold text-gray-900">
                Assessment Type
              </Label>
              <Select
                value={filters.assessmentType || "all"}
                onValueChange={handleAssessmentTypeChange}
                disabled={!!filters.examType}
              >
                <SelectTrigger 
                  id="assessment-type" 
                  className="w-full h-10"
                  disabled={!!filters.examType}
                >
                  <SelectValue placeholder="Select assessment type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Assessment Types</SelectItem>
                  <SelectItem value="pre_assessment">Pre Assessment</SelectItem>
                  <SelectItem value="post_assessment">Post Assessment</SelectItem>
                </SelectContent>
              </Select>
              {filters.examType && (
                <p className="text-xs text-gray-400 mt-1.5">
                  Disabled when Exam Type is selected
                </p>
              )}
            </div>

            {/* Status Filter */}
            <div className="space-y-3">
              <Label htmlFor="status" className="text-sm font-semibold text-gray-900">
                Assessment Status
              </Label>
              <Select
                value={filters.status || "all"}
                onValueChange={handleStatusChange}
              >
                <SelectTrigger id="status" className="w-full h-10">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Footer with Clear Filters button */}
          <div className="px-6 py-4 border-t bg-gray-50">
            <Button
              variant="outline"
              onClick={onClearFilters}
              disabled={!hasActiveFilters}
              className="w-full h-10"
            >
              <X className="h-4 w-4 mr-2" />
              Clear All Filters
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

