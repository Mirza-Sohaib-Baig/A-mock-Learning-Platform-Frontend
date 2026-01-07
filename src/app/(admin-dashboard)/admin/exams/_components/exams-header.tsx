"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, ChevronDown, Filter} from "lucide-react";
import { ExamType } from "@/types/exam-type";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

interface ExamsHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCreateExam: (type: ExamType) => void;
  onQuickSchedule?: () => void;
  onFilterClick?: () => void;
  hasActiveFilters?: boolean;
}

export function ExamsHeader({
  searchQuery,
  onSearchChange,
  onCreateExam,
  onQuickSchedule,
  onFilterClick,
  hasActiveFilters = false,
}: ExamsHeaderProps) {
  const { whoamiUser } = useAuth();
  const { selectedRoleId } = useSidebar();
  const canCreate = hasWhoamiPermission(whoamiUser, "Assessments", "Assessment", "Create", selectedRoleId);
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
      {/* Search Bar */}
      <div className="relative flex-1 max-w-full sm:max-w-xs">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            type="text"
            placeholder="Search exams..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-4 h-8 text-xs border-gray-200 dark:border-border bg-white dark:bg-input text-foreground placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Filter Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onFilterClick}
          className={hasActiveFilters ? "border-blue-500 bg-blue-50" : ""}
        >
          <Filter className="h-4 w-4 mr-2" />
          <span className="text-xs">Filter</span>
          {hasActiveFilters && (
            <span className="ml-2 h-2 w-2 rounded-full bg-blue-500" />
          )}
        </Button>

        {/* Quick Schedule Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onQuickSchedule}
        >
          Quick Schedule
        </Button>

        {/* Create Dropdown */}
        {canCreate && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                size="sm"
              >
                <span className="text-xs mr-2">Create</span>
                <ChevronDown className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={() => onCreateExam(ExamType.PRACTICUM)}>
                Practicum
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateExam(ExamType.PROCTORED)}>
                Proctored
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateExam(ExamType.PRACTICE_ASSIGNMENT)}>
                Practice Assignment
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => onCreateExam(ExamType.PRE_POST_ASSESSMENT)}>
                Pre/Post Assessment
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}
