import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useUpcomingExams } from "@/hooks/use-upcoming-exams";
import { UpcomingExamsQueryParams } from "@/services/upcoming-exams-api";
import { AlertCircle } from "lucide-react";
import { useState } from "react";
import { ExamCard } from "./exam-card";
import { TabContentWrapper } from "./tab-content-wrapper";

export function UpcomingExams() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("all");

  // Build query parameters for the API
  const queryParams: UpcomingExamsQueryParams = {};

  if (selectedCourse !== "all") {
    queryParams.courseId = selectedCourse;
  }

  if (searchTerm.trim()) {
    // Try to match exam title first, then course title
    queryParams.examTitle = searchTerm.trim();
    // If no exam title match, also search in course title
    if (!queryParams.examTitle) {
      queryParams.courseTitle = searchTerm.trim();
    }
  }

  const {
    data: upcomingExams = [],
    isLoading,
    error,
    refetch,
  } = useUpcomingExams(queryParams);

  if (error) {
    return (
      <TabContentWrapper
        tabName="Upcoming"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Failed to load upcoming exams
          </h3>
          <p className="text-sm text-gray-500 mb-4 text-center max-w-sm">
            {error?.message ||
              "An error occurred while loading your upcoming exams"}
          </p>
          <Button onClick={() => refetch()}>Try Again</Button>
        </div>
      </TabContentWrapper>
    );
  }

  if (isLoading) {
    return (
      <TabContentWrapper
        tabName="Upcoming"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-t-lg">
                <Skeleton className="h-6 w-3/4" />
              </div>
              <div className="p-6">
                <div className="grid grid-cols-6 gap-4">
                  <div className="col-span-4 space-y-4">
                    <div className="flex justify-between">
                      <Skeleton className="h-6 w-1/2" />
                      <Skeleton className="h-9 w-32" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-20" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-40" />
                      <Skeleton className="h-3 w-full" />
                      <Skeleton className="h-3 w-3/4" />
                    </div>
                  </div>
                  <div className="col-span-2 flex flex-col items-center gap-4">
                    <div className="text-center space-y-1">
                      <Skeleton className="h-6 w-24 mx-auto" />
                      <Skeleton className="h-6 w-20 mx-auto" />
                      <Skeleton className="h-3 w-32 mx-auto" />
                    </div>
                    <div className="flex gap-2">
                      <Skeleton className="h-9 w-16" />
                      <Skeleton className="h-9 w-20" />
                      <Skeleton className="h-9 w-20" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </TabContentWrapper>
    );
  }

  if (upcomingExams.length === 0) {
    return (
      <TabContentWrapper
        tabName="Upcoming"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="flex flex-col items-center justify-center py-12">
          <div className="text-gray-400 mb-4">
            <svg
              className="w-16 h-16"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || selectedCourse !== "all"
              ? "No matching exams found"
              : "No upcoming exams"}
          </h3>
          <p className="text-sm text-gray-500 text-center max-w-sm">
            {searchTerm || selectedCourse !== "all"
              ? "Try adjusting your search terms or course filter."
              : "You don't have any exams scheduled. Check back later or schedule a new exam."}
          </p>
        </div>
      </TabContentWrapper>
    );
  }

  return (
    <TabContentWrapper
      tabName="Upcoming"
      searchValue={searchTerm}
      selectedCourse={selectedCourse}
      onSearchChange={setSearchTerm}
      onCourseChange={setSelectedCourse}
    >
      <div className="space-y-4">
        {upcomingExams.map((examBooking) => (
          <ExamCard
            key={examBooking.bookingId}
            bookingId={examBooking.bookingId}
            courseTitle={examBooking.course.title}
            courseId={examBooking.course.courseId}
            examTitle={examBooking.exam.title}
            examId={examBooking.exam.examId}
            date={
              examBooking.timeslot
                ? new Date(examBooking.timeslot.date).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : new Date(examBooking.bookingDate).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
            }
            time={
              examBooking.timeslot
                ? new Date(
                    `2000-01-01T${examBooking.timeslot.startTime}`
                  ).toLocaleTimeString("en-US", {
                    hour: "2-digit",
                    minute: "2-digit",
                    hour12: true,
                  })
                : "N/A"
            }
            questions={examBooking.questionCount}
            duration={examBooking.exam.duration}
            examType={examBooking.exam.examType}
            instructions={
              examBooking.exam.instructions
                ? typeof examBooking.exam.instructions === "string"
                  ? examBooking.exam.instructions
                  : typeof examBooking.exam.instructions === "object"
                  ? JSON.stringify(examBooking.exam.instructions)
                  : "No instructions available"
                : "No instructions available"
            }
            canStart={examBooking.canStart}
            canCancel={examBooking.canCancel}
            canReschedule={examBooking.canReschedule}
            daysUntilExam={examBooking.daysUntilExam}
            requiresOnlinePresence={examBooking.requiresOnlinePresence}
          />
        ))}
      </div>
    </TabContentWrapper>
  );
}
