import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PastExamBooking } from "@/services/past-exams-api";
import { Eye, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { useStartExamAttempt } from "@/hooks/use-start-exam-attempt";
import ScheduleExamDialog from "./schedule-exam-dialog";
import { Tooltip, TooltipTrigger, TooltipContent } from "@/components/ui/tooltip";
import { useExamAttemptsSummary } from "@/hooks/use-exam-attempts-summary";

interface PastExamCardProps {
  examBooking: PastExamBooking;
}

export function PastExamCard({ examBooking }: PastExamCardProps) {
  const router = useRouter();

  const handleViewResults = () => {
    // Navigate to exam results page
    router.push(`/exam/${examBooking.exam.examId}/results`);
  };

  const { start, isLoading } = useStartExamAttempt();

  const { data: attemptsSummary, isLoading: attemptsLoading } = useExamAttemptsSummary(
    examBooking.exam.examId
  );

  const handleRetake = () => {
    // Start a new attempt (bookingId present for past bookings)
    start({ bookingId: examBooking.bookingId, examId: examBooking.exam.examId });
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

  return (
    <Card className="shadow-none p-0 rounded-lg gap-0">
      <CardHeader className="bg-gradient-to-r from-gray-50 to-slate-50 text-foreground rounded-t-lg py-2 gap-0">
        <div className="flex items-center justify-between">
          <CardTitle className="capitalize text-base">
            {examBooking.course.title}
          </CardTitle>
          <span className="text-xs px-2 py-1 bg-gray-100 text-gray-800 rounded-full capitalize">
            {examBooking.exam.examType}
          </span>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-0">
          <div className="md:col-span-4 p-4 md:pr-4 md:border-r-2 border-dotted space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <h5 className="text-lg font-medium">{examBooking.exam.title}</h5>
              <div className="flex gap-2">
                {examBooking.computed.canViewResults && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleViewResults}
                    className="w-full sm:w-auto"
                  >
                    <Eye className="mr-2 h-4 w-4" />
                    View Results
                  </Button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <p className="text-sm text-foreground font-medium">
                  Duration
                </p>
                <p className="text-xs text-muted-foreground">
                  {examBooking.exam.duration} minutes
                </p>
              </div>

              <div className="space-y-1">
                <p className="text-sm text-foreground font-medium">
                  Status
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {examBooking.status}
                </p>
              </div>
            </div>

            {examBooking.computed.daysSinceExam !== undefined && (
              <div className="flex items-center gap-2 p-2 bg-blue-50 rounded-md">
                <p className="text-xs text-blue-700">
                  Taken {examBooking.computed.daysSinceExam}{" "}
                  {examBooking.computed.daysSinceExam === 1 ? "day" : "days"} ago
                </p>
              </div>
            )}
          </div>

          <div className="md:col-span-2 p-4 flex flex-col justify-center items-center gap-4">
            <div className="text-center">
              <p className="text-lg font-medium">
                {formatDate(examBooking.bookingDate)}
              </p>
              <p className="text-lg font-bold">
                {formatTime(examBooking.timeslot.startTime)}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2 w-full">
              {examBooking.computed.canRetake && (
                (() => {
                  const disabledDueToNoAttempts =
                    attemptsSummary?.remainingAttempts !== null &&
                    attemptsSummary?.remainingAttempts === 0;
                  const disabled = isLoading || attemptsLoading || disabledDueToNoAttempts;

                  if (disabledDueToNoAttempts) {
                    return (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="w-full sm:w-auto inline-block">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={handleRetake}
                              className="w-full sm:w-auto"
                              disabled={disabled}
                              aria-disabled={disabled}
                            >
                              <RefreshCw className="mr-2 h-4 w-4" />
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
                      onClick={handleRetake}
                      className="w-full sm:w-auto"
                      disabled={disabled}
                    >
                      <RefreshCw className="mr-2 h-4 w-4" />
                      {isLoading || attemptsLoading ? "Starting..." : "Retake"}
                    </Button>
                  );
                })()
              )}

              {examBooking.computed.canViewResults && (
                <Button
                  size="sm"
                  onClick={handleViewResults}
                  className="w-full sm:w-auto"
                >
                  <Eye className="mr-2 h-4 w-4" />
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
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
