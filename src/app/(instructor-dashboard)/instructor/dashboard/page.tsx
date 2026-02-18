"use client";

import { AssignedCoursesSection } from "../../_components/assigned-courses-section";
import { EventsSessions } from "../../_components/events-sessions";
import { InstructorHeader } from "../../_components/instructor-header";
import { OverviewCards } from "../../_components/overview-cards";
import { useAuth } from "@/hooks/use-auth";
import { useInstructorDashboard } from "@/hooks/use-instructor-dashboard";
import { Loader2 } from "lucide-react";
import { Alert, AlertDescription } from "@/components/ui/alert";

export default function InstructorDashboard() {
  const { whoamiUser } = useAuth();
  const { data: dashboardData, isLoading, error } = useInstructorDashboard();

  // Format name for display
  const displayName = whoamiUser?.firstName && whoamiUser?.lastName
    ? `${whoamiUser.firstName} ${whoamiUser.lastName}`
    : whoamiUser?.username || "there";

  // Loading state
  if (isLoading) {
    return (
      <>
        <InstructorHeader>
          <div>
            <h5 className="font-semibold text-lg text-foreground">
              Hello {displayName} 👋
            </h5>
            <p className="text-muted-foreground text-sm">
              Let&apos;s learn something new today!
            </p>
          </div>
        </InstructorHeader>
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
        <InstructorHeader>
          <div>
            <h5 className="font-semibold text-lg text-foreground">
              Hello {displayName} 👋
            </h5>
            <p className="text-muted-foreground text-sm">
              Let&apos;s learn something new today!
            </p>
          </div>
        </InstructorHeader>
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
      <InstructorHeader>
        <div>
          <h5 className="font-semibold text-lg text-foreground">
            Hello {displayName} 👋
          </h5>
          <p className="text-muted-foreground text-sm">
            Let&apos;s learn something new today!
          </p>
        </div>
      </InstructorHeader>
      <div className="flex-1 p-3 sm:p-4 lg:p-6 bg-background">
        <div className="flex flex-col xl:flex-row gap-4 lg:gap-6">
          {/* Main Content */}
          <div className="flex-1 space-y-4 lg:space-y-6 min-w-0">
            {/* Overview Cards - Now using real API data */}
            <OverviewCards data={dashboardData} isLoading={isLoading} />

            {/* Assigned Courses - Now using real API data */}
            <AssignedCoursesSection 
              courses={dashboardData?.totalAssignedCourses?.courses} 
              isLoading={isLoading}
            />
          </div>

          {/* Vertical Divider - Hidden on mobile */}
          <div className="hidden xl:block w-px bg-gray-200 dark:bg-gray-700"></div>

          {/* Right Sidebar */}
          <div className="w-full xl:w-72 2xl:w-80 space-y-4 lg:space-y-6 flex-shrink-0">
            {/* Events & Sessions - Now using real API data */}
            <EventsSessions 
              events={dashboardData?.assignedEvents?.events} 
              isLoading={isLoading}
            />
          </div>
        </div>
      </div>
    </>
  );
}
