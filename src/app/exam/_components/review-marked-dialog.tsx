"use client";

import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";

interface ReviewMarkedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onReviewMarked: () => void;
  onSubmit: () => void;
  markedQuestionsCount: number;
  isLoading?: boolean;
}

export function ReviewMarkedDialog({
  open,
  onOpenChange,
  onReviewMarked,
  onSubmit,
  markedQuestionsCount,
  isLoading = false,
}: ReviewMarkedDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-[400px] p-6">
        <AlertDialogHeader className="text-center space-y-2">
          <AlertDialogTitle className="text-xl font-semibold text-gray-900">
            Please Confirm?
          </AlertDialogTitle>
          <AlertDialogDescription className="text-gray-600 text-sm">
            Choose one of them
          </AlertDialogDescription>
        </AlertDialogHeader>
        
        <div className="flex flex-col gap-3 mt-6">
          <Button
            onClick={onReviewMarked}
            variant="outline"
            className="w-full h-11 border-gray-300 text-gray-700 hover:bg-gray-50 font-medium"
            disabled={isLoading}
          >
            Review Marked
          </Button>
          
          <div className="text-center text-sm text-gray-500 py-1">
            Or
          </div>
          
          <Button
            onClick={onSubmit}
            className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-medium"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin mr-2" />
                Submitting...
              </>
            ) : (
              "Submit"
            )}
          </Button>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
