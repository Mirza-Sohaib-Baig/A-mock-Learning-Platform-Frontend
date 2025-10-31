"use client";

import { ChevronDown, ChevronUp } from "lucide-react";
import { useState, ReactNode } from "react";

interface FilterSectionProps {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
  disabled?: boolean;
}

/**
 * Collapsible accordion wrapper for filter groups
 * Used throughout the report builder sidebar
 */
export function FilterSection({
  title,
  children,
  defaultOpen = false,
  disabled = false,
}: FilterSectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-gray-200 last:border-b-0">
      <button
        type="button"
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
        className={`w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 transition-colors ${
          disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
        }`}
      >
        <span className={`text-sm font-medium ${disabled ? "text-gray-400" : "text-gray-900"}`}>
          {title}
        </span>
        {isOpen ? (
          <ChevronUp className={`h-4 w-4 ${disabled ? "text-gray-400" : "text-gray-500"}`} />
        ) : (
          <ChevronDown className={`h-4 w-4 ${disabled ? "text-gray-400" : "text-gray-500"}`} />
        )}
      </button>
      {isOpen && !disabled && (
        <div className="px-4 py-3 bg-white space-y-2">{children}</div>
      )}
    </div>
  );
}

