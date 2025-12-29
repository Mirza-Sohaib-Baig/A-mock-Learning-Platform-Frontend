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
import { Copy, Loader2 } from "lucide-react";
import { Exam } from "@/types/exam";

interface DuplicateExamDialogProps {
  exam: Exam | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export function DuplicateExamDialog({
  exam,
  open,
  onOpenChange,
  onConfirm,
  isLoading = false,
}: DuplicateExamDialogProps) {
  if (!exam) return null;

  const isAssessment = exam.examCategory === "pre_assessment" || exam.examCategory === "post_assessment";
  const dialogTitle = isAssessment ? "Duplicate Assessment" : "Duplicate Exam";
  const buttonText = isAssessment ? "Duplicate Assessment" : "Duplicate Exam";

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-[425px]">
        <AlertDialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex-shrink-0">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <Copy className="w-5 h-5 text-blue-600" />
              </div>
            </div>
            <div>
              <AlertDialogTitle className="text-lg font-semibold text-foreground">
                {dialogTitle}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                Are you sure you want to duplicate <span className="font-medium text-foreground">
                  {exam.title}
                </span>? This will create a copy of the {isAssessment ? "assessment" : "exam"} with all its settings, questions, and configurations.
              </AlertDialogDescription>
            </div>
          </div>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-3">
          <AlertDialogCancel 
            className="border-border text-foreground hover:bg-muted"
            disabled={isLoading}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="bg-blue-600 hover:bg-blue-700 text-white"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Duplicating...
              </>
            ) : (
              buttonText
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
} 