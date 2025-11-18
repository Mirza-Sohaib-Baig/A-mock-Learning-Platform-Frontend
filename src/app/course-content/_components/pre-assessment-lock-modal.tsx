"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";

interface PreAssessmentLockModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examId?: string;
  courseId: string;
}

export function PreAssessmentLockModal({
  open,
  onOpenChange,
  examId,
  courseId,
}: PreAssessmentLockModalProps) {
  const router = useRouter();

  const handleTakeAssessment = () => {
    if (examId) {
      // Navigate to exam taking page
      router.push(`/exam/${examId}`);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mb-4 flex justify-center">
            <div className="rounded-full bg-gray-100 dark:bg-gray-800 p-4">
              <Lock className="h-8 w-8 text-gray-600 dark:text-gray-400" />
            </div>
          </div>
          <DialogTitle className="text-center">
            Content Locked
          </DialogTitle>
          <DialogDescription className="text-center">
            Please complete the pre-assessment before accessing this content.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <p className="text-center text-sm text-gray-600 dark:text-gray-300">
            The pre-assessment helps us understand your baseline knowledge and
            personalize your learning experience.
          </p>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-row">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          {examId ? (
            <Button
              onClick={handleTakeAssessment}
              className="w-full sm:w-auto"
            >
              Take Pre-Assessment
            </Button>
          ) : (
            <Button disabled className="w-full sm:w-auto">
              Pre-Assessment Not Available
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

