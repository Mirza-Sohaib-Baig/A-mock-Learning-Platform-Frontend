import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { memo } from "react";

interface CheckboxOptionProps {
  label: string;
  value: string;
  isSelected?: boolean;
  onChange?: (checked: boolean) => void;
}

export const CheckboxOption = memo<CheckboxOptionProps>(
  ({ label, value, isSelected = false, onChange }) => {
    const handleClick = (e: React.MouseEvent) => {
      // Prevent double-triggering when clicking directly on checkbox or label
      if (e.target instanceof HTMLElement) {
        const isCheckbox = e.target.closest('[role="checkbox"]');
        const isLabel = e.target.closest('label');
        
        // If clicking on checkbox or label, let the natural behavior handle it
        if (isCheckbox || isLabel) {
          return;
        }
      }
      
      // Otherwise, toggle the checkbox
      onChange?.(!isSelected);
    };

    return (
      <div
        className={cn(
          "flex items-center space-x-3 p-4 rounded-lg border transition-all duration-200 cursor-pointer",
          isSelected
            ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20 shadow-sm"
            : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/50"
        )}
        onClick={handleClick}
      >
        <Checkbox 
          id={value} 
          checked={isSelected}
          onCheckedChange={onChange}
          className="shrink-0" 
        />
        <Label
          className={cn(
            "font-mono flex-1 cursor-pointer text-sm leading-relaxed",
            isSelected ? "text-blue-900 font-medium" : "text-gray-700"
          )}
          htmlFor={value}
        >
          {label}
        </Label>
      </div>
    );
  }
);

CheckboxOption.displayName = "CheckboxOption";

