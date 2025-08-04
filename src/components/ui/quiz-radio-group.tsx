"use client";
import * as React from "react";
import { cn } from "@/lib/utils";

const QuizRadioGroupContext = React.createContext<{
  value?: string;
  onValueChange?: (value: string) => void;
}>({});

const useQuizRadioGroup = () => {
  const context = React.useContext(QuizRadioGroupContext);
  if (!context) {
    throw new Error("QuizRadioGroup components must be used within QuizRadioGroup");
  }
  return context;
};

interface QuizRadioGroupProps {
  value?: string;
  onValueChange?: (value: string) => void;
  children: React.ReactNode;
  className?: string;
}

const QuizRadioGroup = React.forwardRef<
  HTMLDivElement,
  QuizRadioGroupProps
>(({ value, onValueChange, children, className, ...props }, ref) => {
  return (
    <QuizRadioGroupContext.Provider value={{ value, onValueChange }}>
      {children}
    </QuizRadioGroupContext.Provider>
  );
});
QuizRadioGroup.displayName = "QuizRadioGroup";

interface QuizRadioGroupItemProps {
  value: string;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

const QuizRadioGroupItem = React.forwardRef<
  HTMLButtonElement,
  QuizRadioGroupItemProps
>(({ value, children, className, disabled = false, ...props }, ref) => {
  const { value: selectedValue, onValueChange } = useQuizRadioGroup();
  const isSelected = selectedValue === value;

  return (
    <button
      ref={ref}
      type="button"
      role="radio"
      aria-checked={isSelected}
      disabled={disabled}
      onClick={() => onValueChange?.(value)}
      className={cn(
        "relative flex items-center justify-between p-4 rounded-lg border transition-all duration-200",
        "focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        isSelected
          ? "bg-gradient-to-r from-blue-200 to-purple-200 border-transparent shadow-lg"
          : "bg-white border-gray-200 text-gray-900 hover:border-gray-300 hover:shadow-md",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
});
QuizRadioGroupItem.displayName = "QuizRadioGroupItem";

interface QuizRadioGroupItemContentProps {
  children: React.ReactNode;
  className?: string;
}

const QuizRadioGroupItemContent = React.forwardRef<
  HTMLDivElement,
  QuizRadioGroupItemContentProps
>(({ children, className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("flex flex-col items-start flex-1", className)}
      {...props}
    >
      {children}
    </div>
  );
});
QuizRadioGroupItemContent.displayName = "QuizRadioGroupItemContent";

interface QuizRadioGroupItemLabelProps {
  children: React.ReactNode;
  className?: string;
}

const QuizRadioGroupItemLabel = React.forwardRef<
  HTMLSpanElement,
  QuizRadioGroupItemLabelProps
>(({ children, className, ...props }, ref) => {
  return (
    <span
      ref={ref}
      className={cn("font-medium", className)}
      {...props}
    >
      {children}
    </span>
  );
});
QuizRadioGroupItemLabel.displayName = "QuizRadioGroupItemLabel";

interface QuizRadioGroupItemDescriptionProps {
  children: React.ReactNode;
  className?: string;
}

const QuizRadioGroupItemDescription = React.forwardRef<
  HTMLSpanElement,
  QuizRadioGroupItemDescriptionProps
>(({ children, className, ...props }, ref) => {
  return (
    <span
      ref={ref}
      className={cn(
        "text-sm text-gray-500",
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
});
QuizRadioGroupItemDescription.displayName = "QuizRadioGroupItemDescription";

interface QuizRadioGroupItemIndicatorProps {
  className?: string;
}

const QuizRadioGroupItemIndicator = React.forwardRef<
  HTMLDivElement,
  QuizRadioGroupItemIndicatorProps
>(({ className, ...props }, ref) => {
  return (
    <div
      ref={ref}
      className={cn("flex items-center justify-center w-5 h-5", className)}
      {...props}
    >
      <div
        className={cn(
          "w-4 h-4 rounded-full border-2 border-gray-300 bg-transparent transition-all duration-200",
          className
        )}
      >
        <div className="w-2 h-2 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 mx-auto mt-0.5" />
      </div>
    </div>
  );
});
QuizRadioGroupItemIndicator.displayName = "QuizRadioGroupItemIndicator";

// Convenience component for common use case
interface QuizRadioGroupSimpleProps {
  options: Array<{
    value: string;
    label: string;
    description?: string;
  }>;
  value?: string;
  onValueChange?: (value: string) => void;
  className?: string;
  itemClassName?: string;
  labelClassName?: string;
  descriptionClassName?: string;
  indicatorClassName?: string;
}

export {
  QuizRadioGroup,
  QuizRadioGroupItem,
  QuizRadioGroupItemContent,
  QuizRadioGroupItemLabel,
  QuizRadioGroupItemDescription,
  QuizRadioGroupItemIndicator,
  useQuizRadioGroup,
}; 