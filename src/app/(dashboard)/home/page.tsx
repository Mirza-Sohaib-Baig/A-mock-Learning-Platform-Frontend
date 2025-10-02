"use client";

import { Header } from "@/components/header";
import { useRouter } from "next/navigation";
import { ActivityHoursChart } from "./_components/activity-hours-chart";
import { AssignmentsTable } from "./_components/assignments-table";
import { EnrolledCoursesSection } from "./_components/enrolled-courses-section";
import { LecturesCalendar } from "./_components/lectures-calendar";
import {
    mockActivityData,
    mockAssignments,
    mockCoachingSessions,
    mockEnrolledCourses,
    mockExams,
    mockLectures,
} from "./_components/mock-data";
import { OverviewCards } from "./_components/overview-cards";
import { ResumeCourseBanner } from "./_components/resume-course-banner";
import { UpcomingCoaching } from "./_components/upcoming-coaching";
import { UpcomingExams } from "./_components/upcoming-exams";

export default function Home() {
  const router = useRouter();

  const handleCourseClick = (courseId: string) => {
    // Navigate to course page
    router.push(`/courses/${courseId}`);
  };

  const handleResumeCourse = () => {
    router.push("/course-content/ux-design");
  };

  return (
    <>
      <Header>
        <div>
          <h5 className="font-semibold text-lg">Welcome William</h5>
          <p className="text-gray-500 text-sm">
            Let&apos;s Learn something new today!
          </p>
        </div>
      </Header>
      <div className="flex-1 p-6 bg-gray-50">
        <div className="flex gap-4 lg:gap-6">
          {/* Main Content */}
          <div className="flex-1 space-y-4 lg:space-y-6 min-w-0">
            {/* Hero Banner - Now uses dynamic API data */}
            <ResumeCourseBanner
              imageUrl="/images/auth-image.png"
              category="Design"
              title="Foundations of User Experience (UX) Design"
              onResume={handleResumeCourse}
            />

            {/* Overview Cards - Now uses dynamic API data */}
            <OverviewCards enrolledCoursesCount={mockEnrolledCourses.length} />

            {/* Activity Hours Chart - Now uses dynamic API data */}
            <ActivityHoursChart data={mockActivityData} />

            {/* Enrolled Courses - Now uses dynamic API data */}
            <EnrolledCoursesSection
              courses={mockEnrolledCourses}
              onCourseClick={handleCourseClick}
            />

            {/* My Assignments */}
            <AssignmentsTable assignments={mockAssignments} />
          </div>

          {/* Right Sidebar */}
          <div className="w-72 lg:w-80 space-y-4 lg:space-y-6 flex-shrink-0">
            {/* Lectures Calendar */}
            <LecturesCalendar lectures={mockLectures} />

            {/* Upcoming Exam */}
            <UpcomingExams exams={mockExams} />

            {/* Upcoming Coaching Session */}
            <UpcomingCoaching sessions={mockCoachingSessions} />
          </div>
        </div>
      </div>
    </>
  );
}
