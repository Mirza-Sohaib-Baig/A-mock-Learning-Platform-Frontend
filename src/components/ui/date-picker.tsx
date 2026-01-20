"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

interface DatePickerProps {
  date?: Date;
  onDateChange?: (date: Date | undefined) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  minDate?: Date; // Minimum selectable date (disables dates before this)
  disableWeekends?: boolean; // Disable Saturday and Sunday
}

export function DatePicker({
  date,
  onDateChange,
  placeholder = "Pick a date",
  className,
  disabled,
  minDate,
  disableWeekends = false,
}: DatePickerProps) {
  // Helper to check if a date should be disabled
  const isDateDisabled = (day: Date): boolean => {
    // Disable dates before minDate
    if (minDate) {
      const minDateOnly = new Date(minDate);
      minDateOnly.setHours(0, 0, 0, 0);
      const dayOnly = new Date(day);
      dayOnly.setHours(0, 0, 0, 0);
      if (dayOnly < minDateOnly) {
        return true;
      }
    }
    
    // Disable weekends if requested
    if (disableWeekends) {
      const dayOfWeek = day.getDay();
      if (dayOfWeek === 0 || dayOfWeek === 6) { // Sunday (0) or Saturday (6)
        return true;
      }
    }
    
    return false;
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal border-[#E4E4E4]",
            !date && "text-[#989898]",
            className,
          )}
          disabled={disabled}
        >
          <CalendarIcon className="mr-2 h-4 w-4" />
          {date ? format(date, "PPP") : <span>{placeholder}</span>}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <Calendar
          mode="single"
          selected={date}
          onSelect={onDateChange}
          initialFocus
          disabled={isDateDisabled}
          fromDate={minDate}
        />
      </PopoverContent>
    </Popover>
  );
}
