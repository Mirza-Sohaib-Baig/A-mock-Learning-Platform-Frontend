'use client'
import { Button } from "@/components/ui/button";

interface ActionButtonsProps {
  onBack?: () => void;
  onSubmit?: () => void;
  backLabel?: string;
  submitLabel?: string;
  isSubmitDisabled?: boolean;
}

export function ActionButtons({
  onBack,
  onSubmit,
  backLabel = "Back",
  submitLabel = "Submit",
  isSubmitDisabled = false
}: ActionButtonsProps) {
  return (
    <div className="mt-8 flex flex-col sm:flex-row justify-between items-center w-full gap-3 sm:gap-0 px-2 md:px-0">
      <Button
        variant="outline"
        onClick={onBack}
        className="w-full sm:w-25 h-8 sm:h-7 rounded border border-gray-300 dark:border-border bg-white dark:bg-card text-gray-600 dark:text-muted-foreground text-xs font-medium font-poppins hover:bg-gray-50 dark:hover:bg-muted"
      >
        {backLabel}
      </Button>

      <Button
        onClick={onSubmit}
        disabled={isSubmitDisabled}
        className="w-full sm:w-25 h-8 sm:h-7 rounded bg-blue-600 text-white text-xs font-medium font-poppins hover:bg-blue-700 disabled:opacity-50"
      >
        {submitLabel}
      </Button>
    </div>
  );
}
