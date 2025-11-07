"use client";

import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import { useRouter } from "next/navigation";

interface PreAssessmentLockScreenProps {
  examId?: string;
  courseId: string;
  onComplete?: () => void;
}

export function PreAssessmentLockScreen({
  examId,
  courseId,
  onComplete,
}: PreAssessmentLockScreenProps) {
  const router = useRouter();

  const handleTakeAssessment = () => {
    if (examId) {
      // Navigate to exam taking page
      router.push(`/exam/${examId}`);
    }
  };

  return (
    <div className="flex h-screen w-full items-center justify-center bg-white dark:bg-gray-900">
      <div className="mx-auto max-w-md text-center px-6">
        <div className="mb-6 flex justify-center">
          <div className="rounded-full bg-gray-100 dark:bg-gray-800 p-6">
            <Lock className="h-12 w-12 text-gray-600 dark:text-gray-400" />
          </div>
        </div>
        
        <h2 className="mb-4 text-2xl font-semibold text-gray-900 dark:text-white">
          Course Content Locked
        </h2>
        
        <p className="mb-2 text-gray-600 dark:text-gray-300">
          Please complete the pre-assessment before accessing course content.
        </p>
        
        <p className="mb-8 text-sm text-gray-500 dark:text-gray-400">
          The pre-assessment helps us understand your baseline knowledge and
          personalize your learning experience.
        </p>
        
        {examId ? (
          <Button
            onClick={handleTakeAssessment}
            size="lg"
            className="w-full"
          >
            Take Pre-Assessment
          </Button>
        ) : (
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Pre-assessment is not available. Please contact support.
          </p>
        )}
      </div>
    </div>
  );
}

