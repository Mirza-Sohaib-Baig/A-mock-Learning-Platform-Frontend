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
    <div className="flex justify-between items-center w-full max-w-4xl">
      <Button
        variant="outline"
        onClick={onBack}
        className="w-25 h-7 rounded border border-gray-300 bg-white text-gray-600 text-xs font-medium font-poppins hover:bg-gray-50"
      >
        {backLabel}
      </Button>
      
      <Button
        onClick={onSubmit}
        disabled={isSubmitDisabled}
        className="w-25 h-7 rounded bg-blue-600 text-white text-xs font-medium font-poppins hover:bg-blue-700 disabled:opacity-50"
      >
        {submitLabel}
      </Button>
    </div>
  );
}
