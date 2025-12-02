import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { usePastExams } from "@/hooks/use-past-exams";
import { PastExamsQueryParams } from "@/services/past-exams-api";
import { AlertCircle, Eye, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useStartExamAttempt } from "@/hooks/use-start-exam-attempt";
import { useExamAttemptsSummary } from "@/hooks/use-exam-attempts-summary";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { useState } from "react";
import ScheduleExamDialog from "./schedule-exam-dialog";
import { TabContentWrapper } from "./tab-content-wrapper";

export function PastExams() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("all");

  // Build query parameters for the API
  const queryParams: PastExamsQueryParams = {};
  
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
    data: pastExams = [],
    isLoading: pastExamsLoading,
    error: pastExamsError,
    refetch: refetchPastExams,
  } = usePastExams(queryParams);

  const router = useRouter();

  const { start, isLoading } = useStartExamAttempt();

  const handleViewResults = (examId: string) => {
    router.push(`/exam/${examId}/results`);
  };

  // Start a new attempt for a past booking
  const handleRetake = (bookingId: string, examId: string) => {
    // call start with bookingId and examId; navigation will be handled by mutation onSuccess
    start({ bookingId, examId });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  const formatTime = (timeString: string) => {
    return new Date(`2000-01-01T${timeString}`).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h${mins > 0 ? ` ${mins}m` : ""}` : `${mins}m`;
  };

  // Check if there are any errors
  const hasError = pastExamsError;
  const errorMessage = pastExamsError?.message || "An error occurred";

  if (hasError) {
    return (
      <TabContentWrapper 
        tabName="Past"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="flex flex-col items-center justify-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Failed to load data
          </h3>
          <p className="text-sm text-gray-500 mb-4 text-center max-w-sm">
            {errorMessage}
          </p>
          <div className="flex gap-2">
            {pastExamsError && (
              <Button onClick={() => refetchPastExams()}>Retry Past Exams</Button>
            )}
          </div>
        </div>
      </TabContentWrapper>
    );
  }

  if (pastExamsLoading) {
    return (
      <TabContentWrapper 
        tabName="Past"
        searchValue={searchTerm}
        selectedCourse={selectedCourse}
        onSearchChange={setSearchTerm}
        onCourseChange={setSelectedCourse}
      >
        <div className="space-y-4">
          {/* Table Skeleton */}
          <div className="border border-input rounded-[10px] bg-background">
            <div className="p-4">
              <Skeleton className="h-4 w-full mb-4" />
              <Skeleton className="h-4 w-3/4 mb-4" />
              <Skeleton className="h-4 w-1/2" />
            </div>
          </div>
        </div>
      </TabContentWrapper>
    );
  }

  if (pastExams.length === 0) {
    return (
      <TabContentWrapper 
        tabName="Past"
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
              : "No past exams"
            }
          </h3>
          <p className="text-sm text-gray-500 text-center max-w-sm">
            {searchTerm || selectedCourse !== "all"
              ? "Try adjusting your search terms or course filter."
              : "You haven't taken any exams yet. Check the upcoming tab to see available exams."
            }
          </p>
        </div>
      </TabContentWrapper>
    );
  }

  return (
    <TabContentWrapper 
      tabName="Past"
      searchValue={searchTerm}
      selectedCourse={selectedCourse}
      onSearchChange={setSearchTerm}
      onCourseChange={setSelectedCourse}
    >
      <div className="space-y-4">
        {/* Past Exams Table */}
        <div className="border border-input rounded-[10px] bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-muted-foreground">Exam Title</TableHead>
                <TableHead className="text-muted-foreground">Course Name</TableHead>
                <TableHead className="text-muted-foreground">Attemp#</TableHead>
                <TableHead className="text-muted-foreground">Date</TableHead>
                <TableHead className="text-muted-foreground">Time</TableHead>
                <TableHead className="text-muted-foreground">Duration</TableHead>
                <TableHead className="text-muted-foreground">Level</TableHead>
                <TableHead className="text-muted-foreground">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pastExams.map((examBooking) => (
                <TableRow key={examBooking.bookingId}>
                  <TableCell className="font-medium">
                    {examBooking.exam.title}
                  </TableCell>
                  <TableCell>{examBooking.course.title}</TableCell>
                  <TableCell>1</TableCell>
                  <TableCell>{formatDate(examBooking.bookingDate)}</TableCell>
                  <TableCell>{formatTime(examBooking.timeslot.startTime)}</TableCell>
                  <TableCell>{formatDuration(examBooking.exam.duration)}</TableCell>
                  <TableCell className="capitalize">
                    {examBooking.exam.examType}
                  </TableCell>
                  <TableCell>
                    <div className="flex gap-2">
                      {examBooking.computed.canRetake && (
                        (() => {
                          const { data: attemptsSummary, isLoading: attemptsLoading } =
                            useExamAttemptsSummary(examBooking.exam.examId);

                          const disabledDueToNoAttempts =
                            attemptsSummary?.remainingAttempts !== null &&
                            attemptsSummary?.remainingAttempts === 0;

                          const disabled = isLoading || attemptsLoading || disabledDueToNoAttempts;

                          if (disabledDueToNoAttempts) {
                            return (
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <span className="inline-block">
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleRetake(examBooking.bookingId, examBooking.exam.examId)}
                                      disabled={disabled}
                                      className="w-full sm:w-auto"
                                    >
                                      <RefreshCw className="mr-1 h-3 w-3" />
                                      {isLoading || attemptsLoading ? "Starting..." : "Retake"}
                                    </Button>
                                  </span>
                                </TooltipTrigger>
                                <TooltipContent sideOffset={6}>
                                  <span>No attempts remaining for this exam.</span>
                                </TooltipContent>
                              </Tooltip>
                            );
                          }

                          return (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleRetake(examBooking.bookingId, examBooking.exam.examId)}
                              disabled={disabled}
                            >
                              <RefreshCw className="mr-1 h-3 w-3" />
                              {isLoading || attemptsLoading ? "Starting..." : "Retake"}
                            </Button>
                          );
                        })()
                      )}
                      {examBooking.computed.canViewResults && (
                        <Button
                          size="sm"
                          onClick={() => handleViewResults(examBooking.exam.examId)}
                        >
                          <Eye className="mr-1 h-3 w-3" />
                          View Detail
                        </Button>
                      )}
                      <ScheduleExamDialog
                        title="Reschedule Exam"
                        description={`Reschedule your ${examBooking.exam.title} exam to a different time slot`}
                        defaultSelectedCourse={examBooking.course.courseId}
                        defaultSelectedExam={examBooking.exam.examId}
                        defaultSelectedBookingId={examBooking.bookingId}
                        isReschedule={true}
                      >
                        <Button
                          variant="secondary"
                          size="sm"
                          className="w-full sm:w-auto"
                        >
                          Reschedule
                        </Button>
                      </ScheduleExamDialog>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    </TabContentWrapper>
  );
}
