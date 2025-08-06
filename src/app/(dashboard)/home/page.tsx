"use client";

import { useRouter } from "next/navigation";
import { Header } from "../_components/header";
import { ResumeCourseBanner } from "./_components/resume-course-banner";
import { OverviewCards } from "./_components/overview-cards";
import { ActivityHoursChart } from "./_components/activity-hours-chart";
import { EnrolledCoursesSection } from "./_components/enrolled-courses-section";
import { AssignmentsTable } from "./_components/assignments-table";
import { LecturesCalendar } from "./_components/lectures-calendar";
import { UpcomingExams } from "./_components/upcoming-exams";
import { UpcomingCoaching } from "./_components/upcoming-coaching";
import {
  mockEnrolledCourses,
  mockActivityData,
  mockAssignments,
  mockLectures,
  mockExams,
  mockCoachingSessions,
} from "./_components/mock-data";

export default function Home() {
  const router = useRouter();

  const handleCourseClick = (courseId: string) => {
    // Navigate to course page
    router.push(`/courses/${courseId}`);
  };

  const handleResumeCourse = () => {
    router.push("/courses/ux-design");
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
        <div className="flex gap-6">
          {/* Main Content */}
          <div className="flex-1 space-y-6">
            {/* Hero Banner */}
            <ResumeCourseBanner
              imageUrl="/images/auth-image.png"
              category="Design"
              title="Foundations of User Experience (UX) Design"
              onResume={handleResumeCourse}
            />

            {/* Overview Cards */}
            <OverviewCards enrolledCoursesCount={mockEnrolledCourses.length} />

            {/* Activity Hours Chart */}
            <ActivityHoursChart data={mockActivityData} />

            {/* Enrolled Courses */}
            <EnrolledCoursesSection
              courses={mockEnrolledCourses}
              onCourseClick={handleCourseClick}
            />

            {/* My Assignments */}
            <AssignmentsTable assignments={mockAssignments} />
          </div>

          {/* Right Sidebar */}
          <div className="w-80 space-y-6">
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
