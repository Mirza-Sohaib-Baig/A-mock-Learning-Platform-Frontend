"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuickStats } from "@/hooks/use-users";

export function QuickStatsCard() {
  const { data: quickStats, isLoading: isLoadingStats } = useQuickStats();

  return (
    <div>
      <p className="font-semibold mb-2">Quick Stats</p>
      <Card className="shadow-none bg-tertiary py-4">
        <CardContent className="space-y-3">
          <div className="text-sm flex items-center justify-between">
            Course Completed
            <Badge className="bg-gradient-faded px-2 rounded-full text-foreground">
              {isLoadingStats ? (
                <Skeleton className="w-4 h-4" />
              ) : (
                quickStats?.coursesCompleted ?? 0
              )}
            </Badge>
          </div>
          <div className="text-sm flex items-center justify-between">
            Certificates Earned
            <Badge className="bg-gradient-faded px-2 rounded-full text-foreground">
              {isLoadingStats ? (
                <Skeleton className="w-4 h-4" />
              ) : (
                quickStats?.certificatesEarned ?? 0
              )}
            </Badge>
          </div>
          <div className="text-sm flex items-center justify-between">
            Study Streak
            <Badge className="bg-gradient-faded px-2 rounded-full text-foreground">
              {isLoadingStats ? (
                <Skeleton className="w-4 h-4" />
              ) : (
                `${quickStats?.studyStreak ?? 0} days`
              )}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
