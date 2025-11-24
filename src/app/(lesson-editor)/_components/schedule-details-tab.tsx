"use client";

import { Button } from "@/components/ui/button";
import { useScheduledCourseByCourseId } from "@/hooks/use-scheduled-courses";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";

interface ScheduleDetailsTabProps {
  courseId: string;
  onEdit?: () => void;
}

export function ScheduleDetailsTab({
  courseId,
  onEdit,
}: ScheduleDetailsTabProps) {
  const { data, isLoading, error } = useScheduledCourseByCourseId(courseId);

  console.log("🔍 Schedule Details Tab - courseId:", courseId);
  console.log("🔍 Schedule Details Tab - data:", data);
  console.log("🔍 Schedule Details Tab - error:", error);
  console.log("🔍 Schedule Details Tab - isLoading:", isLoading);

  // The API returns data as an object with a 'data' property that could be:
  // - A single ScheduledCourse object (from dedicated endpoint)
  // - An array of ScheduledCourse objects (from fallback)
  const scheduledCourse = Array.isArray(data?.data)
    ? data?.data[0] // If it's an array, take the first one (most recent)
    : data?.data; // If it's a single object, use it directly

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return "-";
    try {
      return format(new Date(dateString), "MMM, dd yyyy");
    } catch {
      return "-";
    }
  };

  const formatDateTime = (dateString: string | undefined) => {
    if (!dateString) return "-";
    try {
      // Format as "MMM, dd yyyy" for registration dates
      return format(new Date(dateString), "MMM, dd yyyy");
    } catch {
      return "-";
    }
  };

  const formatTime = (timeString: string) => {
    try {
      const [hours, minutes] = timeString.split(":");
      const date = new Date();
      date.setHours(parseInt(hours), parseInt(minutes));
      return format(date, "h:mm a");
    } catch {
      return timeString;
    }
  };

  // Get days of the week from daySchedules
  const getDaysOfWeek = () => {
    if (!scheduledCourse?.daySchedules) return "-";
    const days = Object.keys(scheduledCourse.daySchedules);
    const dayLabels = days.map((day) => {
      const dayMap: { [key: string]: string } = {
        monday: "Mon",
        tuesday: "Tue",
        wednesday: "Wed",
        thursday: "Thu",
        friday: "Fri",
        saturday: "Sat",
        sunday: "Sun",
      };
      return dayMap[day.toLowerCase()] || day;
    });
    return dayLabels.join(", ");
  };

  // Get start and end time from daySchedules (assuming all days have same time for weekly)
  const getStartTime = () => {
    if (!scheduledCourse?.daySchedules) return "-";
    const firstDay = Object.values(scheduledCourse.daySchedules)[0];
    return firstDay ? formatTime(firstDay.startTime) : "-";
  };

  const getEndTime = () => {
    if (!scheduledCourse?.daySchedules) return "-";
    const firstDay = Object.values(scheduledCourse.daySchedules)[0];
    return firstDay ? formatTime(firstDay.endTime) : "-";
  };


  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
          <p className="text-gray-600">Loading schedule details...</p>
        </div>
      </div>
    );
  }

  if (error || !scheduledCourse) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <p className="text-gray-600 mb-4">
            No schedule details found for this course.
          </p>
          <Button onClick={onEdit} variant="outline">
            Create Schedule
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-6">
      <div className="space-y-4">
        {/* Course Name */}
        <div>
          <label className="text-base font-bold text-gray-900 block mb-1">
            Course Name
          </label>
          <p className="text-base text-gray-500">
            {scheduledCourse.courseName}
          </p>
        </div>

        {/* Instructor Name */}
        <div>
          <label className="text-sm font-bold text-gray-900 block mb-1">
            Instructor Name
          </label>
          <p className="text-sm text-gray-500">
            {scheduledCourse.instructorName ||
              `${scheduledCourse.instructor?.firstName || ""} ${
                scheduledCourse.instructor?.lastName || ""
              }`.trim() ||
              "-"}
          </p>
        </div>

        {/* Start Date and End Date */}
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-bold text-gray-900 block mb-1">
              Start Date
            </label>
            <p className="text-sm text-gray-500">
              {formatDate(scheduledCourse.startDate)}
            </p>
          </div>
          <div>
            <label className="text-sm font-bold text-gray-900 block mb-1">
              End Date
            </label>
            <p className="text-sm text-gray-500">
              {formatDate(scheduledCourse.endDate)}
            </p>
          </div>
        </div>

        {/* Start Time and End Time */}
        <div className="grid grid-cols-2 gap-6">
          <div>
            <label className="text-sm font-bold text-gray-900 block mb-1">
              Start Time
            </label>
            <p className="text-sm text-gray-500">
              {getStartTime()}
            </p>
          </div>
          <div>
            <label className="text-sm font-bold text-gray-900 block mb-1">
              End Time
            </label>
            <p className="text-sm text-gray-500">
              {getEndTime()}
            </p>
          </div>
        </div>

        {/* Registration Start Date & Time */}
        <div>
          <label className="text-sm font-bold text-gray-900 block mb-1">
            Registration Start Date & Time
          </label>
          <p className="text-sm text-gray-500">
            {scheduledCourse.registrationStartDate
              ? formatDateTime(scheduledCourse.registrationStartDate)
              : "-"}
          </p>
        </div>

        {/* Registration End Date & Time */}
        <div>
          <label className="text-sm font-bold text-gray-900 block mb-1">
            Registration End Date & Time
          </label>
          <p className="text-sm text-gray-500">
            {scheduledCourse.registrationEndDate
              ? formatDateTime(scheduledCourse.registrationEndDate)
              : "-"}
          </p>
        </div>

        {/* Days of the Week */}
        <div>
          <label className="text-sm font-bold text-gray-900 block mb-1">
            Days of the Week
          </label>
          <p className="text-sm text-gray-500">
            {getDaysOfWeek()}
          </p>
        </div>

        {/* Total Course Duration (In weeks) */}
        <div>
          <label className="text-sm font-bold text-gray-900 block mb-1">
            Total Course Duration (In weeks)
          </label>
          <p className="text-sm text-gray-500">
            {scheduledCourse.totalCourseDurationWeeks
              ? `${scheduledCourse.totalCourseDurationWeeks} ${
                  scheduledCourse.totalCourseDurationWeeks === 1
                    ? "week"
                    : "weeks"
                }`
              : "-"}
          </p>
        </div>
      </div>
    </div>
  );
}
