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
    examCategory?: string;
    examSubtype?: string;
    status?: string;
  };
  onFiltersChange: (filters: {
    examCategory?: string;
    examSubtype?: string;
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
  const hasActiveFilters = filters.examCategory || filters.examSubtype || filters.status;
  
  // Check if selected category requires subtypes (Practicum, Proctored, Practice Assignment)
  const requiresSubtype = filters.examCategory && 
    ['practicum', 'proctored', 'practice_assignment'].includes(filters.examCategory);

  const handleCategoryChange = (value: string) => {
    if (value === "all") {
      onFiltersChange({
        ...filters,
        examCategory: undefined,
        examSubtype: undefined, // Clear subtype when category is cleared
      });
    } else {
      onFiltersChange({
        ...filters,
        examCategory: value,
        examSubtype: undefined, // Reset subtype when category changes
      });
    }
  };

  const handleSubtypeChange = (value: string) => {
    if (value === "all") {
      onFiltersChange({
        ...filters,
        examSubtype: undefined,
      });
    } else {
      onFiltersChange({
        ...filters,
        examSubtype: value,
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
            <SheetTitle className="text-lg font-semibold text-gray-900 dark:text-foreground">
              Filter Assessments
            </SheetTitle>
          </div>

          {/* Filters Content */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            {/* Assessment Category Filter (merged Exam Category and Assessment Type) */}
            <div className="space-y-3">
              <Label htmlFor="assessment-category" className="text-sm font-semibold text-gray-900 dark:text-foreground">
                Assessment Category
              </Label>
              <Select
                value={filters.examCategory || "all"}
                onValueChange={handleCategoryChange}
              >
                <SelectTrigger 
                  id="assessment-category" 
                  className="w-full h-10"
                >
                  <SelectValue placeholder="Select assessment category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="practicum">Practicum</SelectItem>
                  <SelectItem value="proctored">Proctored</SelectItem>
                  <SelectItem value="practice_assignment">Practice Assignment</SelectItem>
                  <SelectItem value="pre_assessment">Pre Assessment</SelectItem>
                  <SelectItem value="post_assessment">Post Assessment</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Assessment Type Filter (only shown when Practicum, Proctored, or Practice Assignment is selected) */}
            {requiresSubtype && (
              <div className="space-y-3">
                <Label htmlFor="assessment-type" className="text-sm font-semibold text-gray-900 dark:text-foreground">
                  Assessment Type
                </Label>
                <Select
                  value={filters.examSubtype || "all"}
                  onValueChange={handleSubtypeChange}
                >
                  <SelectTrigger 
                    id="assessment-type" 
                    className="w-full h-10"
                  >
                    <SelectValue placeholder="Select assessment type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="final">Final</SelectItem>
                    <SelectItem value="midterm">Midterm</SelectItem>
                    <SelectItem value="quiz">Quiz</SelectItem>
                    <SelectItem value="assignment">Assignment</SelectItem>
                    <SelectItem value="practical">Practical</SelectItem>
                    <SelectItem value="project">Project</SelectItem>
                    <SelectItem value="homework">Homework</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Status Filter */}
            <div className="space-y-3">
              <Label htmlFor="status" className="text-sm font-semibold text-gray-900 dark:text-foreground">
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
          <div className="px-6 py-4 border-t bg-gray-50 dark:bg-muted">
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

