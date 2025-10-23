"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ClipboardCheck, ClipboardList } from "lucide-react";

interface AssessmentTypeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelectType: (type: "pre_assessment" | "post_assessment") => void;
}

export function AssessmentTypeModal({
  open,
  onOpenChange,
  onSelectType,
}: AssessmentTypeModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold text-gray-900 dark:text-white">
            Select Assessment Type
          </DialogTitle>
          <DialogDescription className="text-gray-600 dark:text-gray-300">
            Choose the type of assessment you want to create
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          <button
            onClick={() => onSelectType("pre_assessment")}
            className="flex flex-col items-center p-6 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all group"
          >
            <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center mb-4 group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-colors">
              <ClipboardList className="w-8 h-8 text-blue-600 dark:text-blue-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Pre-Assessment
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Evaluate learner knowledge before starting the course
            </p>
          </button>

          <button
            onClick={() => onSelectType("post_assessment")}
            className="flex flex-col items-center p-6 border-2 border-gray-300 dark:border-gray-600 rounded-lg hover:border-green-500 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all group"
          >
            <div className="w-16 h-16 rounded-full bg-green-100 dark:bg-green-900 flex items-center justify-center mb-4 group-hover:bg-green-200 dark:group-hover:bg-green-800 transition-colors">
              <ClipboardCheck className="w-8 h-8 text-green-600 dark:text-green-300" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Post-Assessment
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
              Measure learning progress after course completion
            </p>
          </button>
        </div>
        <div className="flex justify-end mt-4">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
