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
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400 dark:text-muted-foreground" />
          <Input
            type="text"
            placeholder="Search assessments..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-4 h-8 text-xs border-gray-200 dark:border-border bg-white dark:bg-input text-foreground placeholder:text-muted-foreground"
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
