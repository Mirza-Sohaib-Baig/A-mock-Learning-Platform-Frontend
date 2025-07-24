"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Search, ChevronDown, Plus, Calendar, FileText, Users } from "lucide-react";

interface ExamsHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCreateExam?: () => void;
  onQuickSchedule?: () => void;
  onCreateFromTemplate?: () => void;
  onBulkImport?: () => void;
}

export function ExamsHeader({
  searchQuery,
  onSearchChange,
  onCreateExam,
  onQuickSchedule,
  onCreateFromTemplate,
  onBulkImport,
}: ExamsHeaderProps) {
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
            className="pl-10 pr-4 h-8 text-xs border-gray-200 bg-white"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {/* Quick Schedule Button */}
        <Button
          variant="outline"
          size="sm"
          onClick={onQuickSchedule}
        >
          Quick Schedule
        </Button>

        {/* Create Dropdown */}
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
            <DropdownMenuItem onClick={onCreateExam}>
              Practicum
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onCreateFromTemplate}>
              Proctored
            </DropdownMenuItem>
            <DropdownMenuItem onClick={onBulkImport}>
              Practice Assignment
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
