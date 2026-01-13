"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";

interface RQHeaderProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onCreate: () => void;
}

export function RQHeader({
  searchQuery,
  onSearchChange,
  onCreate,
}: RQHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 mb-6">
      {/* Search Bar */}
      <div className="relative flex-1 max-w-full sm:max-w-xs">
        <div className="relative">
          <div className="absolute left-[3px] top-1/2 -translate-y-1/2 w-6 h-6 bg-gradient-to-r from-[#155BE9] to-[#BD23EF] rounded-sm flex items-center justify-center">
            <Search className="h-3 w-3 text-white" />
          </div>
          <Input
            type="text"
            placeholder="Search assessments..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-[37px] pr-4 h-[30px] text-xs border-[#E4E4E4] dark:border-border bg-white dark:bg-input text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={onCreate}>
          <span className="text-xs">Create</span>
        </Button>
      </div>
    </div>
  );
}
