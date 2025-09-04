"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useExamReview } from "@/hooks/use-exam-review";
import { AlertCircle, X } from "lucide-react";
import { useState } from "react";
import { ReviewHeader } from "./review-header";
import { QuestionReview } from "./question-review";

interface ExamReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  instanceId: string | null;
}

export function ExamReviewModal({ isOpen, onClose, instanceId }: ExamReviewModalProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const { data: reviewData, isLoading, error } = useExamReview(instanceId);

  if (!isOpen) return null;

  const handleNext = () => {
    if (reviewData && currentQuestionIndex < reviewData.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-xl font-semibold">Exam Review</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="rounded-full"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-auto">
          {isLoading && (
            <div className="p-6 space-y-4">
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-64 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          )}

          {error && (
            <div className="p-6 flex flex-col items-center justify-center h-64">
              <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                Failed to load review
              </h3>
              <p className="text-sm text-gray-500">
                {error.message || "Unable to load the exam review"}
              </p>
            </div>
          )}

          {reviewData && (
            <div>
              {/* Review Header with Score and Stats */}
              <ReviewHeader
                percentage={reviewData.results.percentage}
                passed={reviewData.results.passed}
                score={reviewData.results.score}
                maxScore={reviewData.results.maxScore}
                submittedAt={reviewData.attempt.submittedAt}
              />

              {/* Question Review */}
              <div className="p-6">
                {reviewData.questions.length > 0 && (
                  <QuestionReview
                    question={reviewData.questions[currentQuestionIndex]}
                    questionNumber={currentQuestionIndex + 1}
                    totalQuestions={reviewData.questions.length}
                  />
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer with Navigation */}
        {reviewData && (
          <div className="flex justify-end items-center p-4 border-t">
            <div className="flex gap-2">
              {currentQuestionIndex > 0 && (
                <Button
                  variant="outline"
                  onClick={handlePrevious}
                  className="px-6"
                >
                  Previous
                </Button>
              )}
              {currentQuestionIndex < reviewData.questions.length - 1 ? (
                <Button 
                  onClick={handleNext}
                  className="px-8 bg-gray-900 hover:bg-gray-800 text-white"
                >
                  Next
                </Button>
              ) : (
                <Button 
                  onClick={onClose}
                  className="px-6 bg-gray-900 hover:bg-gray-800 text-white"
                >
                  Close Review
                </Button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
