"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle, Loader2 } from "lucide-react";

interface SubmitExamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  answeredQuestions: number;
  totalQuestions: number;
  isLoading?: boolean;
  isAssessment?: boolean;
}

export function SubmitExamDialog({
  open,
  onOpenChange,
  onConfirm,
  answeredQuestions,
  totalQuestions,
  isLoading = false,
  isAssessment = false,
}: SubmitExamDialogProps) {
  const hasUnansweredQuestions = answeredQuestions < totalQuestions;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-[425px]">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-orange-600" />
              </div>
            </div>
            <div>
              <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                {isAssessment ? "Submit Assessment" : "Submit Exam"}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-gray-600">
                {hasUnansweredQuestions ? (
                  <>
                    You have only answered{" "}
                    <span className="font-medium text-gray-900">
                      {answeredQuestions} out of {totalQuestions}
                    </span>{" "}
                    questions. You can go back to previous questions using the
                    numbered buttons above, or submit now with unanswered
                    questions. Are you sure you want to submit the {isAssessment ? "assessment" : "exam"}?
                  </>
                ) : (
                  <>
                    Are you sure you want to submit your {isAssessment ? "assessment" : "exam"}? Once submitted,
                    you cannot make any changes to your answers.
                  </>
                )}
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3">
          <AlertDialogCancel
            className="border-gray-300 text-gray-700 hover:bg-gray-50"
            disabled={isLoading}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-green-600 hover:bg-green-700 text-white"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Submitting...
              </>
            ) : (
              isAssessment ? "Submit Assessment" : "Submit Exam"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
