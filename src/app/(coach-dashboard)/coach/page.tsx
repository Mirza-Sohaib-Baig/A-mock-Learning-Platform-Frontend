"use client";

import { CoachHeader } from "../_components/coach-header";
import { CoachOverviewCards } from "../_components/coach-overview-cards";
import { useAuth } from "@/hooks/use-auth";
import { useCoachDashboard } from "@/hooks/use-coach-dashboard";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function CoachDashboard() {
  const { whoamiUser } = useAuth();
  const { data: dashboardData, isLoading, error } = useCoachDashboard();

  // Format name for display
  const displayName = whoamiUser?.firstName && whoamiUser?.lastName
    ? `${whoamiUser.firstName} ${whoamiUser.lastName}`
    : whoamiUser?.username || "there";

  // Loading state
  if (isLoading) {
    return (
      <>
        <CoachHeader>
          <div>
            <h5 className="font-semibold text-lg text-foreground">
              Hello {displayName} 👋
            </h5>
            <p className="text-muted-foreground text-sm">
              Welcome to your coach dashboard!
            </p>
          </div>
        </CoachHeader>
        <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="flex items-center gap-2">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              <span className="text-muted-foreground">Loading dashboard data...</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  // Error state
  if (error) {
    return (
      <>
        <CoachHeader>
          <div>
            <h5 className="font-semibold text-lg text-foreground">
              Hello {displayName} 👋
            </h5>
            <p className="text-muted-foreground text-sm">
              Welcome to your coach dashboard!
            </p>
          </div>
        </CoachHeader>
        <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
          <Alert variant="destructive">
            <AlertDescription>
              Failed to load dashboard data: {error.message}
            </AlertDescription>
          </Alert>
        </div>
      </>
    );
  }

  return (
    <>
      <CoachHeader>
        <div>
          <h5 className="font-semibold text-lg text-foreground">
            Hello {displayName} 👋
          </h5>
          <p className="text-muted-foreground text-sm">
            Welcome to your coach dashboard!
          </p>
        </div>
      </CoachHeader>
      <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
        <div className="max-w-7xl mx-auto">
          {/* Overview Cards - Using real API data */}
          <CoachOverviewCards data={dashboardData} isLoading={isLoading} />
        </div>
      </div>
    </>
  );
}

