import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronRight } from "lucide-react";
import { UpcomingExamBooking } from "@/services/upcoming-exams-api";
import { format } from "date-fns";
import { parseTimeString } from "@/lib/timeslot-utils";

interface UpcomingExamsProps {
  exams: UpcomingExamBooking[];
}

// Generate a color based on exam category or type
function getExamColor(exam: UpcomingExamBooking): string {
  const colors = ["#3b82f6", "#8b5cf6", "#16a34a", "#f59e0b", "#ef4444"];
  // Use a simple hash of the examId to consistently assign colors
  const hash = exam.exam.examId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return colors[hash % colors.length];
}

// Format time range from timeslot
function formatExamTime(timeslot: UpcomingExamBooking["timeslot"]): string {
  if (!timeslot) {
    return "No scheduled time";
  }
  
    try {
      const baseDate = new Date(timeslot.date);
      const startDate = parseTimeString(timeslot.startTime, baseDate);
      const endDate = parseTimeString(timeslot.endTime, baseDate);

      // Format date as "MMM d" and time as "h:mm a"
      const dateStr = format(baseDate, "MMM d");
      const startTimeStr = format(startDate, "h:mm a");
      const endTimeStr = format(endDate, "h:mm a");

      return `${dateStr} • ${startTimeStr} - ${endTimeStr}`;
    } catch (error) {
    // Fallback to raw values if parsing fails
    return `${timeslot.date} • ${timeslot.startTime} - ${timeslot.endTime}`;
  }
}

export function UpcomingExams({ exams }: UpcomingExamsProps) {
  if (!exams || exams.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2 lg:pb-3">
          <CardTitle className="text-base lg:text-lg">Upcoming Exam</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-xs text-gray-500 py-2">No upcoming exams</div>
        </CardContent>
      </Card>
    );
  }

  // Filter out exams without timeslots (pre-assessments) for display
  const examsWithTimeslots = exams.filter((exam) => exam.timeslot !== null);

  return (
    <Card>
      <CardHeader className="pb-2 lg:pb-3">
        <CardTitle className="text-base lg:text-lg">Upcoming Exam</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 lg:space-y-3">
        {examsWithTimeslots.slice(0, 3).map((exam) => {
          const color = getExamColor(exam);
          return (
            <div
              key={exam.bookingId}
              className="flex items-center justify-between p-2 lg:p-3 border-l-4 rounded"
              style={{
                borderLeftColor: color,
                backgroundColor:
                  color === "#3b82f6"
                    ? "#eff6ff"
                    : color === "#8b5cf6"
                    ? "#f3e8ff"
                    : color === "#16a34a"
                    ? "#f0fdf4"
                    : color === "#f59e0b"
                    ? "#fffbeb"
                    : "#fef2f2",
              }}
            >
              <div className="flex-1">
                <div className="font-medium text-xs lg:text-sm">
                  {exam.course.title}
                </div>
                <div className="text-xs text-gray-500">
                  {formatExamTime(exam.timeslot)}
                </div>
              </div>
              <ChevronRight className="h-3 w-3 lg:h-4 lg:w-4 text-gray-400" />
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}
