"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useProfileCompletionCalculation } from "@/hooks/use-profile";

export function ProfileCompletionCard() {
  const {
    completionPercentage,
    isLoading: completionLoading,
    hasError: completionError,
  } = useProfileCompletionCalculation();

  return (
    <Card className="border-none shadow-none bg-gradient-faded rounded-lg">
      <CardContent className="space-y-4">
        <h5 className="flex items-center justify-between">
          <span className="font-semibold">Profile Completion</span>
          <span className="text-sm">
            {completionLoading
              ? "Loading..."
              : completionError
              ? "Error"
              : `${completionPercentage}%`}
          </span>
        </h5>
        <Progress
          value={
            completionLoading || completionError ? 0 : completionPercentage
          }
          progressClassName="bg-gradient"
        />
        {completionError && (
          <p className="text-xs text-red-500">Unable to load completion data</p>
        )}
      </CardContent>
    </Card>
  );
}
