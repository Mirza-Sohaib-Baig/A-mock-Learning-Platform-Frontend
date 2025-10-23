"use client";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCreateScheduledCourse } from "@/hooks/use-scheduled-courses";
import { useInstructors } from "@/hooks/use-users";
import { updateCourse } from "@/services/courses-api";
import {
  DAYS_OF_WEEK,
  RECURRENCE_OPTIONS,
  ScheduledCourseFormData,
} from "@/types/scheduled-course";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, ClockIcon } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z
  .object({
    courseName: z.string().min(1, "Course name is required"),
    instructor: z.string().min(1, "Instructor is required"),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().min(1, "End date is required"),
    recurrence: z.enum(["weekly", "bi-weekly", "custom"]),
    daySchedules: z
      .object({
        monday: z
          .object({
            startTime: z.string(),
            endTime: z.string(),
          })
          .optional(),
        tuesday: z
          .object({
            startTime: z.string(),
            endTime: z.string(),
          })
          .optional(),
        wednesday: z
          .object({
            startTime: z.string(),
            endTime: z.string(),
          })
          .optional(),
        thursday: z
          .object({
            startTime: z.string(),
            endTime: z.string(),
          })
          .optional(),
        friday: z
          .object({
            startTime: z.string(),
            endTime: z.string(),
          })
          .optional(),
        saturday: z
          .object({
            startTime: z.string(),
            endTime: z.string(),
          })
          .optional(),
        sunday: z
          .object({
            startTime: z.string(),
            endTime: z.string(),
          })
          .optional(),
      })
      .refine(
        (daySchedules) => {
          const hasSelectedDay = Object.values(daySchedules).some(
            (schedule) => schedule && schedule.startTime && schedule.endTime
          );
          return hasSelectedDay;
        },
        {
          message: "At least one day must be selected with valid times",
        }
      ),
    registrationStartDate: z.string().optional(),
    registrationEndDate: z.string().optional(),
    totalCourseDurationWeeks: z.number().optional(),
    customInterval: z.number().optional(),
  })
  .refine(
    (data) => {
      if (data.endDate && data.startDate) {
        return new Date(data.endDate) >= new Date(data.startDate);
      }
      return true;
    },
    {
      message: "End date must be equal to or after start date",
      path: ["endDate"],
    }
  )
  .refine(
    (data) => {
      // Validate that end time > start time for each selected day
      const days = Object.entries(data.daySchedules);
      for (const [day, schedule] of days) {
        if (schedule && schedule.startTime && schedule.endTime) {
          const startTime = schedule.startTime.split(":").map(Number);
          const endTime = schedule.endTime.split(":").map(Number);
          const startMinutes = startTime[0] * 60 + startTime[1];
          const endMinutes = endTime[0] * 60 + endTime[1];

          if (endMinutes <= startMinutes) {
            return false;
          }
        }
      }
      return true;
    },
    {
      message: "End time must be after start time for each selected day",
      path: ["daySchedules"],
    }
  )
  .refine(
    (data) => {
      if (data.registrationEndDate && data.registrationStartDate) {
        return (
          new Date(data.registrationEndDate) >=
          new Date(data.registrationStartDate)
        );
      }
      return true;
    },
    {
      message:
        "Registration end date must be equal to or after registration start date",
      path: ["registrationEndDate"],
    }
  );

interface ScheduledCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
  defaultCourseName?: string;
  defaultInstructorId?: string;
  courseId?: string; // If provided, associates the schedule with this course
}

export function ScheduledCourseModal({
  open,
  onOpenChange,
  onSuccess,
  defaultCourseName,
  defaultInstructorId,
  courseId,
}: ScheduledCourseModalProps) {
  console.log("ScheduledCourseModal render - open:", open);
  const [selectedDays, setSelectedDays] = useState<Set<string>>(new Set());
  const createScheduledCourseMutation = useCreateScheduledCourse();
  const { instructors, loading: instructorsLoading } = useInstructors(open);

  useEffect(() => {
    console.log("ScheduledCourseModal open state changed to:", open);
  }, [open]);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ScheduledCourseFormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courseName: defaultCourseName || "",
      instructor: defaultInstructorId || "",
      startDate: "",
      endDate: "",
      recurrence: "weekly",
      daySchedules: {},
      registrationStartDate: "",
      registrationEndDate: "",
      totalCourseDurationWeeks: undefined,
    },
  });

  // Update form when default values change
  useEffect(() => {
    if (open && defaultCourseName) {
      setValue("courseName", defaultCourseName);
    }
    if (open && defaultInstructorId) {
      setValue("instructor", defaultInstructorId);
    }
  }, [open, defaultCourseName, defaultInstructorId, setValue]);

  const watchedValues = watch();

  const handleDayToggle = (dayKey: string) => {
    const newSelectedDays = new Set(selectedDays);
    if (newSelectedDays.has(dayKey)) {
      newSelectedDays.delete(dayKey);
      // Clear the schedule for this day
      setValue(`daySchedules.${dayKey}`, undefined);
    } else {
      newSelectedDays.add(dayKey);
      // Initialize with default times
      setValue(`daySchedules.${dayKey}`, {
        startTime: "09:00",
        endTime: "17:00",
      });
    }
    setSelectedDays(newSelectedDays);
  };

  const formatDateForInput = (date: Date) => {
    return date.toISOString().split("T")[0];
  };

  const formatTimeForInput = (time: string) => {
    // Convert from 24-hour to 12-hour format for display
    const [hours, minutes] = time.split(":");
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? "PM" : "AM";
    const displayHour = hour % 12 || 12;
    return `${displayHour.toString().padStart(2, "0")}:${minutes} ${ampm}`;
  };

  const parseTimeFromInput = (timeString: string) => {
    // Convert from 12-hour to 24-hour format
    const [time, ampm] = timeString.split(" ");
    const [hours, minutes] = time.split(":");
    let hour = parseInt(hours);

    if (ampm === "PM" && hour !== 12) {
      hour += 12;
    } else if (ampm === "AM" && hour === 12) {
      hour = 0;
    }

    return `${hour.toString().padStart(2, "0")}:${minutes}`;
  };

  const onSubmit = async (data: ScheduledCourseFormData) => {
    try {
      console.log("🔵 Modal courseId prop:", courseId);

      // Convert day schedules to the format expected by the API
      const daySchedules: {
        [key: string]: { startTime: string; endTime: string };
      } = {};

      Object.entries(data.daySchedules).forEach(([day, schedule]) => {
        if (schedule && selectedDays.has(day)) {
          daySchedules[day] = {
            startTime: parseTimeFromInput(schedule.startTime),
            endTime: parseTimeFromInput(schedule.endTime),
          };
        }
      });

      const scheduleData = {
        courseName: data.courseName,
        instructorId: data.instructor,
        startDate: data.startDate,
        endDate: data.endDate,
        recurrence: data.recurrence,
        daySchedules,
        registrationStartDate: data.registrationStartDate,
        registrationEndDate: data.registrationEndDate,
        totalCourseDurationWeeks: data.totalCourseDurationWeeks,
        ...(data.recurrence === "custom" &&
          data.customInterval && {
            customRecurrenceConfig: {
              interval: data.customInterval,
              pattern: "custom",
            },
          }),
      };

      // If courseId is provided, PATCH the existing course
      // Otherwise, POST to create a new scheduled course
      if (courseId) {
        console.log("🔵 PATCH /courses/" + courseId);
        const payload = {
          isInstructorLed: true,
          scheduledCourseData: scheduleData,
        };
        console.log("🔵 PATCH Payload:", payload);

        await updateCourse(courseId, payload);
        toast.success("Course updated to instructor-led successfully!");
      } else {
        console.log("🔵 POST /scheduled-courses");
        const payload = {
          ...scheduleData,
        };
        console.log("🔵 POST Payload:", payload);

        await createScheduledCourseMutation.mutateAsync(payload);
      }

      // Reset form and close modal
      reset();
      setSelectedDays(new Set());
      onOpenChange(false);

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      console.error("Error saving scheduled course:", error);
      toast.error("Failed to save scheduled course. Please try again.");
    }
  };

  const handleCancel = () => {
    reset();
    setSelectedDays(new Set());
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            Scheduled Instructor-Led Course
          </DialogTitle>
          <p className="text-sm text-gray-500 mt-1">
            Easily configure recurring classes with flexible dates, times, and
            patterns.
          </p>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 py-4">
          {/* Course Details */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <Label htmlFor="courseName" className="text-sm font-medium">
                Course Name
              </Label>
              <Controller
                name="courseName"
                control={control}
                render={({ field }) => (
                  <Input {...field} placeholder="Enter" className="mt-1" />
                )}
              />
              {errors.courseName && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.courseName.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="instructor" className="text-sm font-medium">
                Instructor
              </Label>
              <Controller
                name="instructor"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder="Enter Instructor Name" />
                    </SelectTrigger>
                    <SelectContent>
                      {instructors?.map((instructor) => (
                        <SelectItem
                          key={instructor.userId}
                          value={instructor.userId}
                        >
                          {instructor.fullName}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
              {errors.instructor && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.instructor.message}
                </p>
              )}
            </div>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <Label htmlFor="startDate" className="text-sm font-medium">
                Start Date
              </Label>
              <Controller
                name="startDate"
                control={control}
                render={({ field }) => (
                  <div className="relative mt-1">
                    <Input {...field} type="date" className="pl-10" />
                    <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                )}
              />
              {errors.startDate && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.startDate.message}
                </p>
              )}
            </div>
            <div>
              <Label htmlFor="endDate" className="text-sm font-medium">
                End Date
              </Label>
              <Controller
                name="endDate"
                control={control}
                render={({ field }) => (
                  <div className="relative mt-1">
                    <Input {...field} type="date" className="pl-10" />
                    <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                )}
              />
              {errors.endDate && (
                <p className="text-red-500 text-xs mt-1">
                  {errors.endDate.message}
                </p>
              )}
            </div>
          </div>

          {/* Recurrence */}
          <div>
            <Label className="text-sm font-medium">Recurrence</Label>
            <div className="flex gap-2 mt-2">
              {RECURRENCE_OPTIONS.map((option) => (
                <Controller
                  key={option.value}
                  name="recurrence"
                  control={control}
                  render={({ field }) => (
                    <Button
                      type="button"
                      variant={
                        field.value === option.value ? "default" : "outline"
                      }
                      onClick={() => field.onChange(option.value)}
                      className="flex-1"
                    >
                      {option.label}
                    </Button>
                  )}
                />
              ))}
            </div>

            {/* Custom Interval - Show only when Custom is selected */}
            {watch("recurrence") === "custom" && (
              <div className="mt-4">
                <Label htmlFor="customInterval" className="text-sm font-medium">
                  Custom Interval (weeks)
                </Label>
                <Controller
                  name="customInterval"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      type="number"
                      min="1"
                      placeholder="Enter number of weeks (e.g., 3 for every 3 weeks)"
                      className="mt-1"
                      onChange={(e) =>
                        field.onChange(
                          e.target.value ? parseInt(e.target.value) : undefined
                        )
                      }
                    />
                  )}
                />
                <p className="text-xs text-gray-500 mt-1">
                  Classes will occur every {watch("customInterval") || "X"}{" "}
                  weeks on the selected days
                </p>
              </div>
            )}
          </div>

          {/* Days of the Week */}
          <div>
            <Label className="text-sm font-medium">Days of the Week</Label>
            <div className="space-y-3 mt-3">
              {DAYS_OF_WEEK.map((day) => (
                <div key={day.key} className="flex items-center space-x-4">
                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id={day.key}
                      checked={selectedDays.has(day.key)}
                      onCheckedChange={() => handleDayToggle(day.key)}
                    />
                    <Label
                      htmlFor={day.key}
                      className="text-sm font-medium min-w-[60px]"
                    >
                      {day.short}
                    </Label>
                  </div>

                  {selectedDays.has(day.key) && (
                    <div className="flex items-center space-x-4 flex-1">
                      <div className="flex-1">
                        <Label className="text-xs text-gray-500">
                          Start Time
                        </Label>
                        <Controller
                          name={`daySchedules.${day.key}.startTime`}
                          control={control}
                          render={({ field }) => (
                            <div className="relative">
                              <Input {...field} type="time" className="pl-8" />
                              <ClockIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            </div>
                          )}
                        />
                      </div>
                      <div className="flex-1">
                        <Label className="text-xs text-gray-500">
                          End Time
                        </Label>
                        <Controller
                          name={`daySchedules.${day.key}.endTime`}
                          control={control}
                          render={({ field }) => (
                            <div className="relative">
                              <Input {...field} type="time" className="pl-8" />
                              <ClockIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                            </div>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
            {errors.daySchedules && (
              <p className="text-red-500 text-xs mt-1">
                {errors.daySchedules.message}
              </p>
            )}
          </div>

          {/* Registration Dates */}
          <div className="grid grid-cols-2 gap-6">
            <div>
              <Label
                htmlFor="registrationStartDate"
                className="text-sm font-medium"
              >
                Registration Start Date & Time
              </Label>
              <Controller
                name="registrationStartDate"
                control={control}
                render={({ field }) => (
                  <Input {...field} type="datetime-local" className="mt-1" />
                )}
              />
            </div>
            <div>
              <Label
                htmlFor="registrationEndDate"
                className="text-sm font-medium"
              >
                Registration End Date & Time
              </Label>
              <Controller
                name="registrationEndDate"
                control={control}
                render={({ field }) => (
                  <Input {...field} type="datetime-local" className="mt-1" />
                )}
              />
            </div>
          </div>

          {/* Course Duration */}
          <div>
            <Label
              htmlFor="totalCourseDurationWeeks"
              className="text-sm font-medium"
            >
              Total Course Duration (In weeks)
            </Label>
            <Controller
              name="totalCourseDurationWeeks"
              control={control}
              render={({ field }) => (
                <Input
                  {...field}
                  type="number"
                  placeholder="Enter"
                  className="mt-1"
                  onChange={(e) =>
                    field.onChange(
                      e.target.value ? parseInt(e.target.value) : undefined
                    )
                  }
                />
              )}
            />
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={createScheduledCourseMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={createScheduledCourseMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              {createScheduledCourseMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Saving...
                </>
              ) : (
                "Save Scheduled"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
