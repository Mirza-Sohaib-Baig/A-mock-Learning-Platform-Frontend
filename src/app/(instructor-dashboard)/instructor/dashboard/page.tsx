"use client";

import { ActivityHoursChart } from "../../_components/activity-hours-chart";
import { AssignedCoursesSection } from "../../_components/assigned-courses-section";
import { EventsSessions } from "../../_components/events-sessions";
import { InstructorHeader } from "../../_components/instructor-header";
import { InstructorRating } from "../../_components/instructor-rating";
import { OverviewCards } from "../../_components/overview-cards";
import { ResumeCourseBanner } from "../../_components/resume-course-banner";
import { TeachingSchedule } from "../../_components/teaching-schedule";
import { useAuth } from "@/hooks/use-auth";

export default function InstructorDashboard() {
  const { whoamiUser } = useAuth();

  return (
    <>
      <InstructorHeader>
        <div>
          <h5 className="font-semibold text-lg text-foreground">
            Hello {whoamiUser?.username} 👋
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
            {/* Hero Banner */}
            <ResumeCourseBanner />

            {/* Overview Cards */}
            <OverviewCards />

            {/* Activity Hours Chart */}
            <ActivityHoursChart />

            {/* Assigned Courses */}
            <AssignedCoursesSection />
          </div>

          {/* Vertical Divider - Hidden on mobile */}
          <div className="hidden xl:block w-px bg-gray-200 dark:bg-gray-700"></div>

          {/* Right Sidebar */}
          <div className="w-full xl:w-72 2xl:w-80 space-y-4 lg:space-y-6 flex-shrink-0">
            {/* Instructor Rating */}
            <InstructorRating />

            {/* Teaching Schedule */}
            <TeachingSchedule />

            {/* Events & Sessions */}
            <EventsSessions />
          </div>
        </div>
      </div>
    </>
  );
}
