import { GoogleCalendar } from "@/components/icons/google-calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useCancelExamBooking } from "@/hooks/use-upcoming-exams";
import { AlertCircle, Clock, TriangleAlert } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ScheduleExamDialog from "./schedule-exam-dialog";
import { StartExamButton } from "./start-exam-button";

interface ExamCardProps {
  bookingId?: string;
  courseTitle: string;
  courseId?: string;
  examTitle: string;
  examId?: string;
  date: string;
  time: string;
  questions: number;
  duration?: number;
  examType?: string;
  instructions: string | string[];
  canStart?: boolean;
  canCancel?: boolean;
  canReschedule?: boolean;
  daysUntilExam?: number;
  requiresOnlinePresence?: boolean;
}

export function ExamCard({
  bookingId,
  courseTitle,
  courseId,
  examTitle,
  examId,
  date,
  time,
  questions,
  duration,
  examType,
  instructions,
  canStart = false,
  canCancel = true,
  canReschedule = true,
  daysUntilExam,
  requiresOnlinePresence = true,
}: ExamCardProps) {
  const cancelExamMutation = useCancelExamBooking();
  const router = useRouter();
  const [showCancelDialog, setShowCancelDialog] = useState(false);

  const handleCancelExam = () => {
    setShowCancelDialog(true);
  };

  const handleConfirmCancel = () => {
    if (bookingId) {
      cancelExamMutation.mutate(bookingId);
      setShowCancelDialog(false);
    }
  };

  const handleAddToCalendar = () => {
    // Create a Google Calendar event URL
    const startDate = new Date(`${date} ${time}`);
    const endDate = new Date(startDate.getTime() + (duration || 60) * 60000); // Add duration in minutes

    const formatGoogleDate = (date: Date) => {
      return date.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
    };

    const calendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
      examTitle
    )}&dates=${formatGoogleDate(startDate)}/${formatGoogleDate(
      endDate
    )}&details=${encodeURIComponent(
      `Course: ${courseTitle}\nExam Type: ${
        examType || "Exam"
      }\nQuestions: ${questions}\nDuration: ${duration || "N/A"} minutes`
    )}&location=Online`;

    window.open(calendarUrl, "_blank");
  };

  // Convert instructions to array if it's a string
  // Handle case where instructions might be an object (API error case)
  // Debug logging to identify the issue
  if (
    typeof instructions === "object" &&
    instructions !== null &&
    !Array.isArray(instructions)
  ) {
    console.warn("ExamCard received object for instructions:", instructions);
  }

  const instructionsList = Array.isArray(instructions)
    ? instructions.map((item) =>
        typeof item === "string" ? item : JSON.stringify(item)
      )
    : instructions && typeof instructions === "string"
    ? [instructions]
    : instructions && typeof instructions === "object"
    ? [JSON.stringify(instructions)]
    : ["Valid photo ID", "Webcam", "1 Monitor (Disconnect additional)"];
  return (
    <>
      <Card className="shadow-none p-0 rounded-lg gap-0">
        <CardHeader className="bg-gradient-faded text-foreground rounded-t-lg py-2 gap-0">
          <div className="flex items-center justify-between">
            <CardTitle className="capitalize text-base">
              {courseTitle}
            </CardTitle>
            {examType && (
              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full capitalize">
                {examType}
              </span>
            )}
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-0">
            <div className="md:col-span-4 p-4 md:pr-4 md:border-r-2 border-dotted space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <h5 className="text-lg font-medium">{examTitle}</h5>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleAddToCalendar}
                  className="w-full sm:w-auto"
                >
                  <GoogleCalendar className="mr-2" />
                  Add to calendar
                </Button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <p className="text-sm text-foreground font-medium">
                    Questions
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Total {questions} questions
                  </p>
                </div>

                {duration && (
                  <div className="space-y-1">
                    <p className="text-sm text-foreground font-medium flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Duration
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {duration} minutes
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-1">
                <p className="text-sm text-foreground font-medium">
                  {requiresOnlinePresence
                    ? "Webcam/Monitor Requirements"
                    : "Instructions"}
                </p>
                <ul className="list-disc list-inside text-xs text-muted-foreground pl-4 space-y-1">
                  {instructionsList.map((instruction, index) => (
                    <li key={index}>
                      {typeof instruction === "string"
                        ? instruction
                        : JSON.stringify(instruction)}
                    </li>
                  ))}
                </ul>
              </div>

              {daysUntilExam !== undefined && daysUntilExam <= 3 && (
                <div className="flex items-center gap-2 p-2 bg-orange-50 rounded-md">
                  <AlertCircle className="h-4 w-4 text-orange-600" />
                  <p className="text-xs text-orange-700">
                    Exam is in {daysUntilExam}{" "}
                    {daysUntilExam === 1 ? "day" : "days"}
                  </p>
                </div>
              )}
            </div>

            <div className="md:col-span-2 p-4 flex flex-col justify-center items-center gap-4">
              <div className="text-center">
                <p className="text-lg font-medium">{date}</p>
                <p className="text-lg font-bold">{time}</p>
                {requiresOnlinePresence && (
                  <p className="text-sm text-muted-foreground text-xs mt-1">
                    Be online 15 minutes before start time
                  </p>
                )}
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-2 w-full">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancelExam}
                  disabled={!canCancel || cancelExamMutation.isPending}
                  className={`w-full sm:w-auto ${
                    !canCancel ? "opacity-50" : ""
                  }`}
                >
                  {cancelExamMutation.isPending ? "Cancelling..." : "Cancel"}
                </Button>

                {canReschedule && (
                  <ScheduleExamDialog
                    title="Reschedule Exam"
                    description={`Reschedule your ${examTitle} exam to a different time slot`}
                    defaultSelectedCourse={courseId}
                    defaultSelectedExam={examId} // Use examId to show exam details and filter timeslots
                    defaultSelectedBookingId={bookingId} // Use bookingId to call the reschedule API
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
                )}

                <StartExamButton
                  examId={examId}
                  bookingId={bookingId}
                  // disabled={!canStart}
                  className={`w-full sm:w-auto ${
                    !canStart ? "opacity-50" : ""
                  }`}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Cancel Exam Booking Dialog */}
      <Dialog open={showCancelDialog} onOpenChange={setShowCancelDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader className="flex flex-row items-start gap-4 space-y-0">
            <div className="flex-shrink-0">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-100">
                <TriangleAlert className="h-5 w-5 text-red-600" />
              </div>
            </div>
            <div className="flex-1">
              <DialogTitle className="text-lg font-semibold text-gray-900">
                Cancel Exam
              </DialogTitle>
              <DialogDescription className="mt-2 text-sm text-gray-500">
                Are you sure you want to cancel your booking for{" "}
                <span className="font-medium">{examTitle}</span>? This action
                cannot be undone and you will need to reschedule if you want to
                take this exam.
              </DialogDescription>
            </div>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => setShowCancelDialog(false)}
              disabled={cancelExamMutation.isPending}
            >
              Keep Exam
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmCancel}
              disabled={cancelExamMutation.isPending}
            >
              {cancelExamMutation.isPending ? "Cancelling..." : "Cancel Exam"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
