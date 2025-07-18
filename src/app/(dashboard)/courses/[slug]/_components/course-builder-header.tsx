"use client";

import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

interface CourseBuilderHeaderProps {
  courseTitle: string;
  onSaveAndExit: () => void;
  onProceed: () => void;
  onBack: () => void;
}

export function CourseBuilderHeader({
  courseTitle,
  onSaveAndExit,
  onProceed,
  onBack,
}: CourseBuilderHeaderProps) {
  return (
    <div className="flex items-center justify-between w-full px-6 py-4">
      <div className="flex items-center gap-4">
        <h1 className="text-base font-semibold text-black">{courseTitle}</h1>
      </div>

      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="sm"
          onClick={onProceed}
          className="h-8 px-4 bg-blue-600 text-white hover:bg-blue-700 border-0"
        >
          Proceed
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={onSaveAndExit}
          className="h-8 px-4 bg-gray-800 text-white hover:bg-gray-900 border-0"
        >
          Save & Exit
        </Button>
      </div>
    </div>
  );
}
