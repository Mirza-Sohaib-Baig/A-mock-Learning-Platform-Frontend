"use client";

import { Header } from "@/components/header";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

/** Capitalize first letter of a string (title case for a single word) */
function toTitleCase(str: string | undefined): string {
  if (!str?.trim()) return "";
  return str.trim().charAt(0).toUpperCase() + str.trim().slice(1).toLowerCase();
}
import { EnrolledCoursesSection } from "./_components/enrolled-courses-section";
import { mockEnrolledCourses } from "./_components/mock-data";
import { OverviewCards } from "./_components/overview-cards";
import { ResumeCourseBanner } from "./_components/resume-course-banner";
import { TimeSpentByCourseChart } from "./_components/time-spent-by-course-chart";
import { TimezoneInitializer } from "@/components/timezone-initializer";

export default function Home() {
  const router = useRouter();
  const { whoamiUser } = useAuth();

  const displayName = useMemo(() => {
    const first = toTitleCase(whoamiUser?.firstName);
    const last = toTitleCase(whoamiUser?.lastName);
    if (first || last) return [first, last].filter(Boolean).join(" ");
    return whoamiUser?.username ?? "";
  }, [whoamiUser?.firstName, whoamiUser?.lastName, whoamiUser?.username]);

  const handleCourseClick = (courseId: string) => {
    // Navigate to course page
    router.push(`/courses/${courseId}`);
  };

  const handleResumeCourse = () => {
    router.push("/course-content/ux-design");
  };

  return (
    <>
      <TimezoneInitializer />
      <Header>
        <div>
          <h5 className="font-semibold text-lg">
            Welcome {displayName || "there"}
          </h5>
          <p className="text-gray-500 text-sm">
            Let&apos;s Learn something new today!
          </p>
        </div>
      </Header>
      <div className="flex-1 p-6 bg-gray-50">
        <div className="flex gap-4 lg:gap-6">
          {/* Main Content */}
          <div className="flex-1 space-y-4 lg:space-y-6 min-w-0">
            {/* Dashboard metrics - top, uses GET /learner/dashboard/metrics */}
            <OverviewCards enrolledCoursesCount={mockEnrolledCourses.length} />

            {/* Hero Banner */}
            <ResumeCourseBanner
              imageUrl="/images/auth-image.png"
              category="Design"
              title="Foundations of User Experience (UX) Design"
              onResume={handleResumeCourse}
            />

            {/* Time spent by course — bar chart from GET /learner/dashboard/metrics */}
            <TimeSpentByCourseChart />

            {/* Enrolled Courses */}
            <EnrolledCoursesSection
              courses={mockEnrolledCourses}
              onCourseClick={handleCourseClick}
            />
          </div>
        </div>
      </div>
    </>
  );
}
