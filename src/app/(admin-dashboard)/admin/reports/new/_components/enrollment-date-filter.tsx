"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DateRangeFilter } from "@/types/reports";
import { Calendar } from "lucide-react";

interface EnrollmentDateFilterProps {
  dateRange: DateRangeFilter | null;
  onChange: (dateRange: DateRangeFilter | null) => void;
}

export function EnrollmentDateFilter({
  dateRange,
  onChange,
}: EnrollmentDateFilterProps) {
  const handleFromChange = (value: string) => {
    onChange({
      from: value,
      to: dateRange?.to || "",
    });
  };

  const handleToChange = (value: string) => {
    onChange({
      from: dateRange?.from || "",
      to: value,
    });
  };

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor="enrollment-from" className="text-xs text-gray-600 mb-1.5 block">
          From
        </Label>
        <div className="relative">
          <Input
            id="enrollment-from"
            type="date"
            value={dateRange?.from || ""}
            onChange={(e) => handleFromChange(e.target.value)}
            className="pl-9 text-sm"
          />
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>
      <div>
        <Label htmlFor="enrollment-to" className="text-xs text-gray-600 mb-1.5 block">
          To
        </Label>
        <div className="relative">
          <Input
            id="enrollment-to"
            type="date"
            value={dateRange?.to || ""}
            onChange={(e) => handleToChange(e.target.value)}
            className="pl-9 text-sm"
          />
          <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}

