"use client";

import { Button } from "@/components/ui/button";
import { useProfileCompletionCalculation } from "@/hooks/use-profile";

interface ProfileProgressProps {
  onProfileCompletionClick: () => void;
}

export function ProfileProgress({
  onProfileCompletionClick,
}: ProfileProgressProps) {
  const {
    completionPercentage,
    isComplete,
    missingQuestions,
    totalRequiredQuestions,
    answeredRequiredQuestions,
    isLoading,
    hasError,
  } = useProfileCompletionCalculation();

  if (isLoading) {
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-medium text-[#333] dark:text-gray-300">
            Profile completed
          </span>
          <span className="text-xs font-semibold text-[#333] dark:text-gray-300">
            Loading...
          </span>
        </div>
        <div className="relative w-full h-1.5 bg-[#EAEAEA] rounded-full overflow-hidden">
          <div className="h-full bg-gradient rounded-full animate-pulse" />
        </div>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className="space-y-3">
        <div className="text-center">
          <p className="text-xs text-red-500 mb-2">
            Error loading profile data. Please refresh the page.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => window.location.reload()}
            className="text-xs"
          >
            Refresh
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Profile Progress */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={onProfileCompletionClick}
          className="text-xs font-medium text-[#333] dark:text-gray-300 hover:text-primary cursor-pointer transition-colors"
        >
          Profile completed
        </button>
        <span className="text-xs font-semibold text-[#333] dark:text-gray-300">
          {completionPercentage}%
        </span>
      </div>

      <div className="relative w-full h-1.5 bg-[#EAEAEA] rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient rounded-full transition-all"
          style={{ width: `${completionPercentage}%` }}
        />
      </div>

      {/* Profile Completion Message */}
      {!isComplete && (
        <div className="mt-3 text-center">
          <p className="text-xs text-muted-foreground mb-2">
            {missingQuestions.length > 0
              ? `Complete ${missingQuestions.length} required question${
                  missingQuestions.length > 1 ? "s" : ""
                } to finish your profile`
              : "Complete your profile to unlock more features"}
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={onProfileCompletionClick}
            className="text-xs"
          >
            Complete Profile
          </Button>
        </div>
      )}
    </div>
  );
}
