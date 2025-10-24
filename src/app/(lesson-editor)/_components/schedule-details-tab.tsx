"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useScheduledCourseByCourseId } from "@/hooks/use-scheduled-courses";
import { format } from "date-fns";
import { Calendar, Clock, Edit, Loader2, RefreshCw, User } from "lucide-react";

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
      return format(new Date(dateString), "MMM dd, yyyy");
    } catch {
      return "-";
    }
  };

  const formatDateTime = (dateString: string | undefined) => {
    if (!dateString) return "-";
    try {
      return format(new Date(dateString), "MMM dd, yyyy 'at' h:mm a");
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

  const getRecurrenceLabel = (recurrence: string) => {
    switch (recurrence) {
      case "weekly":
        return "Weekly";
      case "bi-weekly":
        return "Bi-Weekly";
      case "custom":
        return "Custom";
      default:
        return recurrence;
    }
  };

  const getDayLabel = (day: string) => {
    const days: { [key: string]: string } = {
      monday: "Monday",
      tuesday: "Tuesday",
      wednesday: "Wednesday",
      thursday: "Thursday",
      friday: "Friday",
      saturday: "Saturday",
      sunday: "Sunday",
    };
    return days[day.toLowerCase()] || day;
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
    <div className="space-y-6">
      {/* Header with Edit Button */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-semibold text-gray-900">
            Schedule Details
          </h2>
          <p className="text-sm text-gray-500 mt-1">
            View and manage instructor-led course schedule
          </p>
        </div>
        <Button onClick={onEdit} className="flex items-center gap-2">
          <Edit className="h-4 w-4" />
          Edit Schedule
        </Button>
      </div>

      <Separator />

      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Basic Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500">
                Course Name
              </label>
              <p className="text-base text-gray-900 mt-1">
                {scheduledCourse.courseName}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">
                Instructor
              </label>
              <div className="flex items-center gap-2 mt-1">
                <User className="h-4 w-4 text-gray-400" />
                <p className="text-base text-gray-900">
                  {scheduledCourse.instructor?.firstName}{" "}
                  {scheduledCourse.instructor?.lastName}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Schedule Configuration */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Schedule Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Start Date
              </label>
              <p className="text-base text-gray-900 mt-1">
                {formatDate(scheduledCourse.startDate)}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                End Date
              </label>
              <p className="text-base text-gray-900 mt-1">
                {formatDate(scheduledCourse.endDate)}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500 flex items-center gap-2">
                <RefreshCw className="h-4 w-4" />
                Recurrence Type
              </label>
              <Badge variant="secondary" className="mt-1">
                {getRecurrenceLabel(scheduledCourse.recurrence)}
              </Badge>
            </div>
            {scheduledCourse.totalCourseDurationWeeks && (
              <div>
                <label className="text-sm font-medium text-gray-500">
                  Total Duration
                </label>
                <p className="text-base text-gray-900 mt-1">
                  {scheduledCourse.totalCourseDurationWeeks} weeks
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Days of the Week & Times */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Days & Times</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {scheduledCourse.daySchedules &&
              Object.entries(scheduledCourse.daySchedules).map(
                ([day, schedule]) => (
                  <div
                    key={day}
                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      <Badge variant="outline">{getDayLabel(day)}</Badge>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>
                        {formatTime(schedule.startTime)} -{" "}
                        {formatTime(schedule.endTime)}
                      </span>
                    </div>
                  </div>
                )
              )}
          </div>
        </CardContent>
      </Card>

      {/* Registration Period */}
      {(scheduledCourse.registrationStartDate ||
        scheduledCourse.registrationEndDate) && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Registration Period</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {scheduledCourse.registrationStartDate && (
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Registration Start
                  </label>
                  <p className="text-base text-gray-900 mt-1">
                    {formatDateTime(scheduledCourse.registrationStartDate)}
                  </p>
                </div>
              )}
              {scheduledCourse.registrationEndDate && (
                <div>
                  <label className="text-sm font-medium text-gray-500">
                    Registration End
                  </label>
                  <p className="text-base text-gray-900 mt-1">
                    {formatDateTime(scheduledCourse.registrationEndDate)}
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Metadata</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="text-gray-500">Created By</label>
              <p className="text-gray-900 mt-1">
                {scheduledCourse.createdBy || "System"}
              </p>
            </div>
            <div>
              <label className="text-gray-500">Created At</label>
              <p className="text-gray-900 mt-1">
                {formatDateTime(scheduledCourse.createdAt)}
              </p>
            </div>
            {scheduledCourse.lastModifiedBy && (
              <div>
                <label className="text-gray-500">Last Modified By</label>
                <p className="text-gray-900 mt-1">
                  {scheduledCourse.lastModifiedBy}
                </p>
              </div>
            )}
            {scheduledCourse.updatedAt && (
              <div>
                <label className="text-gray-500">Last Modified At</label>
                <p className="text-gray-900 mt-1">
                  {formatDateTime(scheduledCourse.updatedAt)}
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
