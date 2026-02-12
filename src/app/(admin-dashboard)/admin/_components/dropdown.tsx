"use client";

import { useState, useEffect, useRef } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DropdownOption {
  label: string;
  value: string;
}

interface DropdownProps {
  options: DropdownOption[];
  defaultValue?: string;
  value?: string; // Controlled value
  onSelect?: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function Dropdown({
  options,
  defaultValue,
  value,
  onSelect,
  placeholder = "Select option",
  className,
}: DropdownProps) {
  // Use controlled value if provided, otherwise use internal state with defaultValue
  const [internalValue, setInternalValue] = useState(
    defaultValue || options[0]?.value || "",
  );
  const selectedValue = value !== undefined ? value : internalValue;
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const currentOption = options.find(
    (option) => option.value === selectedValue,
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelect = (selectedValue: string) => {
    // Only update internal state if not controlled (value prop not provided)
    if (value === undefined) {
      setInternalValue(selectedValue);
    }
    setIsDropdownOpen(false);
    onSelect?.(selectedValue);
  };

  return (
    <div className={cn("relative", className)} ref={dropdownRef}>
      <button
        className="flex items-center gap-2 px-3 py-1 text-xs font-semibold text-gray-700 bg-gray-100 rounded-md border border-gray-200 hover:bg-gray-200 transition-colors"
        onClick={() => setIsDropdownOpen(!isDropdownOpen)}
      >
        {currentOption?.label || placeholder}
        <ChevronDown
          className={`w-3 h-3 transition-transform ${isDropdownOpen ? "rotate-180" : ""}`}
        />
      </button>

      {isDropdownOpen && (
        <div className="absolute top-full mt-1 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-10 min-w-[120px]">
          {options.map((option) => (
            <button
              key={option.value}
              className={cn(
                "w-full text-left px-3 py-2 text-xs hover:bg-gray-50 first:rounded-t-md last:rounded-b-md",
                selectedValue === option.value
                  ? "text-blue-600 bg-blue-50"
                  : "text-gray-700",
              )}
              onClick={() => handleSelect(option.value)}
            >
              {option.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
