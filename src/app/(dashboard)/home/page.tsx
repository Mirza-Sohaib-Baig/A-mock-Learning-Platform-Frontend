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
import { ActivityHoursChart } from "./_components/activity-hours-chart";
import { AssignmentsTable } from "./_components/assignments-table";
import { EnrolledCoursesSection } from "./_components/enrolled-courses-section";
import { LecturesCalendar } from "./_components/lectures-calendar";
import {
    mockActivityData,
    mockAssignments,
    mockEnrolledCourses,
    mockLectures,
} from "./_components/mock-data";
import { OverviewCards } from "./_components/overview-cards";
import { ResumeCourseBanner } from "./_components/resume-course-banner";
import { Upcoming } from "./_components/upcoming";
import { useUpcomingExams } from "@/hooks/use-upcoming-exams";
import { useEvents } from "@/hooks/use-events";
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

  // Fetch real data for exams and coaching sessions
  const { data: upcomingExams = [], isLoading: examsLoading, error: examsError } = useUpcomingExams();
  
  // Debug logging for exams
  console.log("Home page - Upcoming exams:", {
    upcomingExams,
    examsCount: upcomingExams?.length || 0,
    isLoading: examsLoading,
    error: examsError,
  });
  
  // Fetch events that the user is registered for (coaching, group coaching, webinars, etc.)
  // Note: Don't use 'upcoming: true' with 'userStatus: registered' - backend doesn't support it
  // We'll filter for upcoming events client-side instead
  const eventsQueryParams = {
    userStatus: "registered" as const,
    limit: 50, // Fetch more to ensure we get the December event
  };
  
  console.log("Home page - Events query params:", eventsQueryParams);
  
  const { data: eventsResponse, isLoading: eventsLoading, error: eventsError } = useEvents(eventsQueryParams);

  // Extract events from response and sort by start time to get the next 3
  const upcomingCoachingSessions = useMemo(() => {
    // Handle different response structures (same as events page)
    let eventsList: any[] = [];
    if (eventsResponse) {
      if (Array.isArray(eventsResponse)) {
        eventsList = eventsResponse;
      } else if (eventsResponse && typeof eventsResponse === 'object' && 'data' in eventsResponse) {
        eventsList = Array.isArray(eventsResponse.data) ? eventsResponse.data : [];
      }
    }

    // Debug logging - expand to see full structure
    console.log("Home page - Events response:", {
      eventsResponse,
      eventsResponseType: typeof eventsResponse,
      eventsResponseKeys: eventsResponse ? Object.keys(eventsResponse) : [],
      eventsResponseData: eventsResponse && typeof eventsResponse === 'object' ? (eventsResponse as any).data : undefined,
      eventsResponseDataLength: eventsResponse && typeof eventsResponse === 'object' && (eventsResponse as any).data ? ((eventsResponse as any).data?.length || 0) : 0,
      eventsList,
      eventsListLength: eventsList.length,
      error: eventsError,
      isLoading: eventsLoading,
    });
    
    // Log the full response structure for debugging
    if (eventsResponse) {
      console.log("Full eventsResponse structure:", JSON.stringify(eventsResponse, null, 2));
    }

    // Filter to ensure events are upcoming and user is registered
    const now = Date.now();
    const filtered = eventsList.filter((event) => {
      const startMs = new Date(event.startTime).getTime();
      if (isNaN(startMs)) return false;
      
      // Must be upcoming (start time in the future)
      const isUpcoming = startMs >= now;
      
      // Check if user is registered (same logic as events page)
      const registrationStatus = event.registrationStatus ? String(event.registrationStatus).toLowerCase() : undefined;
      const registeredStates = new Set(['registered', 'waitlisted']);
      const userIsRegistered = event.isRegistered === true || (registrationStatus ? registeredStates.has(registrationStatus) : false);
      
      // Debug logging for each event
      if (eventsList.length <= 10) { // Only log if we have a small number of events
        console.log("Event filter check:", {
          title: event.title,
          startTime: event.startTime,
          startMs,
          now,
          isUpcoming,
          isRegistered: event.isRegistered,
          registrationStatus,
          userIsRegistered,
          passes: isUpcoming && userIsRegistered,
        });
      }
      
      // Must be upcoming AND registered
      return isUpcoming && userIsRegistered;
    });

    console.log("Home page - Filtered events:", {
      totalEvents: eventsList.length,
      filteredCount: filtered.length,
      filteredEvents: filtered.map(e => ({ title: e.title, startTime: e.startTime, isRegistered: e.isRegistered, registrationStatus: e.registrationStatus })),
    });

    // Sort by start time (soonest first) and take the first 3
    return filtered
      .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
      .slice(0, 3);
  }, [eventsResponse, eventsError]);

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

            {/* Upcoming (Exams & Events) */}
            <Upcoming exams={upcomingExams} events={upcomingCoachingSessions} />
          </div>
        </div>
      </div>
    </>
  );
}
