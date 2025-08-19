import { Label } from "@/components/ui/label";
import { RadioGroupItem } from "@/components/ui/radio-group";
import { cn } from "@/lib/utils";
import { memo } from "react";

interface RadioOptionProps {
  label: string;
  value: string;
  isSelected?: boolean;
}

export const RadioOption = memo<RadioOptionProps>(
  ({ label, value, isSelected = false }) => {
    return (
      <div
        className={cn(
          "flex items-center space-x-3 p-4 rounded-lg border transition-all duration-200 cursor-pointer",
          isSelected
            ? "border-blue-500 bg-blue-50 ring-2 ring-blue-500/20 shadow-sm"
            : "border-gray-200 hover:border-blue-300 hover:bg-blue-50/50"
        )}
      >
        <RadioGroupItem value={value} id={value} className="shrink-0" />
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

RadioOption.displayName = "RadioOption";
