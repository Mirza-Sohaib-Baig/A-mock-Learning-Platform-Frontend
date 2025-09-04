"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { useExamReview } from "@/hooks/use-exam-review";
import { motion } from "framer-motion";
import { AlertCircle } from "lucide-react";
import { InlineQuestionReview } from "./inline-question-review";

interface InlineExamReviewProps {
  instanceId: string | null;
  percentage: number;
  passed: boolean;
  submittedAt: string;
}

export function InlineExamReview({ 
  instanceId, 
  percentage, 
  passed,
  submittedAt 
}: InlineExamReviewProps) {
  const { data: reviewData, isLoading, error } = useExamReview(instanceId);

  if (isLoading) {
    return (
      <div className="py-8">
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-32 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-8">
        <div className="flex flex-col items-center justify-center h-32">
          <AlertCircle className="h-8 w-8 text-red-500 mb-2" />
          <p className="text-sm text-gray-500">
            Failed to load exam review
          </p>
        </div>
      </div>
    );
  }

  if (!reviewData || reviewData.questions.length === 0) {
    return null;
  }

  return (
    <motion.div 
      className="pt-6"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      {/* All Questions Listed Vertically */}
      <div className="space-y-6">
        {reviewData.questions.map((question, index) => (
          <motion.div
            key={question.questionId}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05, duration: 0.3 }}
          >
            <InlineQuestionReview
              question={question}
              questionNumber={index + 1}
              totalQuestions={reviewData.questions.length}
            />
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
