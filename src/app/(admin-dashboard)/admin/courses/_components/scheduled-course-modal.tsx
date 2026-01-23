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
import { useCreateScheduledCourse, useUpdateScheduledCourse } from "@/hooks/use-scheduled-courses";
import { useInstructors } from "@/hooks/use-users";
import { useCourseById } from "@/hooks/use-courses";
import {
  DAYS_OF_WEEK,
  RECURRENCE_OPTIONS,
  ScheduledCourse,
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
    courseName: z.string().trim().min(1, "Course name is required"),
    instructor: z.string().trim().min(1, "Instructor is required"),
    startDate: z.string().trim().min(1, "Start date is required"),
    endDate: z.string().trim().min(1, "End date is required"),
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
      .optional(),
    registrationStartDate: z.string().optional(),
    registrationEndDate: z.string().optional(),
    totalCourseDurationWeeks: z.number().optional(),
    customInterval: z.number().optional(),
    weeklyDurationStartDate: z.string().optional(),
    weeklyDurationEndDate: z.string().optional(),
    weeklyStartTime: z.string().optional(),
    weeklyEndTime: z.string().optional(),
    biWeeklySelectedDays: z.array(z.string()).optional(),
    biWeeklyStartTime: z.string().optional(),
    biWeeklyEndTime: z.string().optional(),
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
      // For weekly recurrence, require start and end times
      if (data.recurrence === "weekly") {
        return !!(data.weeklyStartTime && data.weeklyEndTime && data.weeklyStartTime.trim() && data.weeklyEndTime.trim());
      }
      // For custom recurrence, require at least one day with valid times
      if (data.recurrence === "custom") {
        if (!data.daySchedules) {
          return false;
        }
        const hasSelectedDay = Object.values(data.daySchedules).some(
          (schedule) => schedule && schedule.startTime && schedule.endTime && schedule.startTime.trim() && schedule.endTime.trim()
        );
        return hasSelectedDay;
      }
      return true;
    },
    {
      message: "Start time and end time are required",
      path: ["weeklyStartTime"], // Better error path for weekly
    }
  )
  .refine(
    (data) => {
      // Validate weekly end time > start time
      if (data.recurrence === "weekly" && data.weeklyStartTime && data.weeklyEndTime) {
        try {
          const startTime = data.weeklyStartTime.split(":").map(Number);
          const endTime = data.weeklyEndTime.split(":").map(Number);
          if (startTime.length !== 2 || endTime.length !== 2) return false;
          const startMinutes = startTime[0] * 60 + startTime[1];
          const endMinutes = endTime[0] * 60 + endTime[1];
          return endMinutes > startMinutes;
        } catch {
          return false;
        }
      }
      // Validate that end time > start time for each selected day (for custom)
      if (data.recurrence === "custom" && data.daySchedules) {
        const days = Object.entries(data.daySchedules);
        for (const [day, schedule] of days) {
          if (schedule && schedule.startTime && schedule.endTime) {
            try {
              const startTime = schedule.startTime.split(":").map(Number);
              const endTime = schedule.endTime.split(":").map(Number);
              if (startTime.length !== 2 || endTime.length !== 2) return false;
              const startMinutes = startTime[0] * 60 + startTime[1];
              const endMinutes = endTime[0] * 60 + endTime[1];
              if (endMinutes <= startMinutes) {
                return false;
              }
            } catch {
              return false;
            }
          }
        }
      }
      return true;
    },
    {
      message: "End time must be after start time",
      path: ["weeklyEndTime"], // Better error path
    }
  )
  .refine(
    (data) => {
      // Validate weekly duration dates if weekly recurrence and both dates are provided
      if (data.recurrence === "weekly") {
        if (data.weeklyDurationEndDate && data.weeklyDurationStartDate && 
            data.weeklyDurationEndDate.trim() && data.weeklyDurationStartDate.trim()) {
          const startDate = new Date(data.weeklyDurationStartDate);
          const endDate = new Date(data.weeklyDurationEndDate);
          if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
            return false;
          }
          return endDate >= startDate;
        }
      }
      return true;
    },
    {
      message:
        "Weekly duration end date must be equal to or after start date",
      path: ["weeklyDurationEndDate"],
    }
  )
  .refine(
    (data) => {
      // Validate bi-weekly: require exactly 2 days selected
      if (data.recurrence === "bi-weekly") {
        return (
          data.biWeeklySelectedDays &&
          data.biWeeklySelectedDays.length === 2
        );
      }
      return true;
    },
    {
      message: "Exactly two days must be selected for bi-weekly recurrence",
      path: ["biWeeklySelectedDays"],
    }
  )
  .refine(
    (data) => {
      // Validate bi-weekly: require start and end times
      if (data.recurrence === "bi-weekly") {
        return data.biWeeklyStartTime && data.biWeeklyEndTime;
      }
      return true;
    },
    {
      message: "Start time and end time are required for bi-weekly recurrence",
      path: ["biWeeklyStartTime"],
    }
  )
  .refine(
    (data) => {
      // Validate bi-weekly: end time must be after start time
      if (
        data.recurrence === "bi-weekly" &&
        data.biWeeklyStartTime &&
        data.biWeeklyEndTime
      ) {
        const startTime = data.biWeeklyStartTime.split(":").map(Number);
        const endTime = data.biWeeklyEndTime.split(":").map(Number);
        const startMinutes = startTime[0] * 60 + startTime[1];
        const endMinutes = endTime[0] * 60 + endTime[1];

        return endMinutes > startMinutes;
      }
      return true;
    },
    {
      message: "End time must be after start time",
      path: ["biWeeklyEndTime"],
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
  existingScheduledCourse?: ScheduledCourse; // If provided, populate form with existing data
}

export function ScheduledCourseModal({
  open,
  onOpenChange,
  onSuccess,
  defaultCourseName,
  defaultInstructorId,
  courseId,
  existingScheduledCourse,
}: ScheduledCourseModalProps) {
  console.log("ScheduledCourseModal render - open:", open);
  const [selectedDays, setSelectedDays] = useState<Set<string>>(new Set());
  const [biWeeklySelectedDays, setBiWeeklySelectedDays] = useState<Set<string>>(new Set());
  const createScheduledCourseMutation = useCreateScheduledCourse();
  const updateScheduledCourseMutation = useUpdateScheduledCourse();
  
  // Fetch course data to get organizationId (only when courseId is provided)
  const { course: courseData } = useCourseById(courseId || "");
  const organizationId = courseId ? (courseData?.organizationId) : undefined;
  
  // Pass organizationId to useInstructors hook
  const { instructors, loading: instructorsLoading } = useInstructors(open, organizationId);
  
  const isEditMode = !!existingScheduledCourse;

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ScheduledCourseFormData>({
    resolver: zodResolver(formSchema) as any,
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
      weeklyDurationStartDate: "",
      weeklyDurationEndDate: "",
      weeklyStartTime: "",
      weeklyEndTime: "",
      biWeeklySelectedDays: [],
      biWeeklyStartTime: "",
      biWeeklyEndTime: "",
    },
  });

  // Reset form when modal closes
  useEffect(() => {
    console.log("ScheduledCourseModal open state changed to:", open);
    
    if (!open) {
      reset();
      setSelectedDays(new Set());
      setBiWeeklySelectedDays(new Set());
    }
  }, [open, reset]);

  // Populate form with existing scheduled course data
  useEffect(() => {
    if (open && existingScheduledCourse) {
      const sc = existingScheduledCourse;
      
      // Basic fields
      setValue("courseName", sc.courseName || defaultCourseName || "");
      setValue("instructor", sc.instructorId || defaultInstructorId || "");
      setValue("startDate", sc.startDate || "");
      setValue("endDate", sc.endDate || "");
      setValue("recurrence", sc.recurrence || "weekly");
      setValue("totalCourseDurationWeeks", sc.totalCourseDurationWeeks);
      
      // Registration dates
      if (sc.registrationStartDate) {
        // Convert ISO string to datetime-local format
        const regStart = new Date(sc.registrationStartDate);
        const regStartLocal = new Date(regStart.getTime() - regStart.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
        setValue("registrationStartDate", regStartLocal);
      }
      if (sc.registrationEndDate) {
        const regEnd = new Date(sc.registrationEndDate);
        const regEndLocal = new Date(regEnd.getTime() - regEnd.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 16);
        setValue("registrationEndDate", regEndLocal);
      }
      
      // Handle different recurrence types
      if (sc.recurrence === "weekly" && sc.daySchedules) {
        // For weekly, get the first day's times (all days should have same time)
        const firstDay = Object.values(sc.daySchedules)[0];
        if (firstDay) {
          setValue("weeklyStartTime", firstDay.startTime || "");
          setValue("weeklyEndTime", firstDay.endTime || "");
        }
        // Set weekly duration dates (same as start/end dates)
        setValue("weeklyDurationStartDate", sc.startDate || "");
        setValue("weeklyDurationEndDate", sc.endDate || "");
      } else if (sc.recurrence === "bi-weekly" && sc.daySchedules) {
        // For bi-weekly, get the selected days and times
        const dayKeys = Object.keys(sc.daySchedules);
        setBiWeeklySelectedDays(new Set(dayKeys));
        setValue("biWeeklySelectedDays", dayKeys);
        
        const firstDay = Object.values(sc.daySchedules)[0];
        if (firstDay) {
          setValue("biWeeklyStartTime", firstDay.startTime || "");
          setValue("biWeeklyEndTime", firstDay.endTime || "");
        }
      } else if (sc.recurrence === "custom" && sc.daySchedules) {
        // For custom, populate all selected days
        const dayKeys = Object.keys(sc.daySchedules);
        setSelectedDays(new Set(dayKeys));
        
        // Populate day schedules
        Object.entries(sc.daySchedules).forEach(([day, schedule]) => {
          setValue(`daySchedules.${day}.startTime` as any, schedule.startTime || "");
          setValue(`daySchedules.${day}.endTime` as any, schedule.endTime || "");
        });
        
        // Set custom interval if available
        if (sc.customRecurrenceConfig?.interval) {
          setValue("customInterval", sc.customRecurrenceConfig.interval);
        }
      }
    } else if (open && !existingScheduledCourse) {
      // Reset form for new scheduled course
      if (defaultCourseName) {
        setValue("courseName", defaultCourseName);
      }
      if (defaultInstructorId) {
        setValue("instructor", defaultInstructorId);
      }
    }
  }, [open, existingScheduledCourse, defaultCourseName, defaultInstructorId, setValue]);

  // Sync biWeeklySelectedDays with form value
  const biWeeklyDays = watch("biWeeklySelectedDays");
  useEffect(() => {
    if (biWeeklyDays && Array.isArray(biWeeklyDays)) {
      setBiWeeklySelectedDays(new Set(biWeeklyDays));
    }
  }, [biWeeklyDays]);

  // Clear day schedules when switching recurrence types
  const recurrence = watch("recurrence");
  useEffect(() => {
    if (recurrence === "bi-weekly") {
      // Clear weekly/custom day schedules when switching to bi-weekly
      setSelectedDays(new Set());
      setValue("daySchedules", {});
    } else if (recurrence === "custom") {
      // Clear bi-weekly selections when switching to custom
      setBiWeeklySelectedDays(new Set());
      setValue("biWeeklySelectedDays", []);
    } else if (recurrence === "weekly") {
      // Clear bi-weekly selections when switching to weekly
      setBiWeeklySelectedDays(new Set());
      setValue("biWeeklySelectedDays", []);
    }
  }, [recurrence, setValue]);

  const watchedValues = watch();

  const handleDayToggle = (dayKey: string) => {
    const newSelectedDays = new Set(selectedDays);
    if (newSelectedDays.has(dayKey)) {
      newSelectedDays.delete(dayKey);
      // Clear the schedule for this day
      setValue(`daySchedules.${dayKey}` as any, undefined);
    } else {
      newSelectedDays.add(dayKey);
      // Initialize with default times
      setValue(`daySchedules.${dayKey}` as any, {
        startTime: "09:00",
        endTime: "17:00",
      });
    }
    setSelectedDays(newSelectedDays);
  };

  const handleBiWeeklyDayToggle = (dayKey: string) => {
    const newSelectedDays = new Set(biWeeklySelectedDays);
    if (newSelectedDays.has(dayKey)) {
      newSelectedDays.delete(dayKey);
    } else {
      // Only allow maximum 2 days for bi-weekly
      if (newSelectedDays.size < 2) {
        newSelectedDays.add(dayKey);
      } else {
        toast.error("Only two days can be selected for bi-weekly recurrence");
        return;
      }
    }
    setBiWeeklySelectedDays(newSelectedDays);
    setValue("biWeeklySelectedDays", Array.from(newSelectedDays));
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
      console.log("🔵 Form submitted with data:", data);
      console.log("🔵 Modal courseId prop:", courseId);
      console.log("🔵 Selected days:", selectedDays);
      console.log("🔵 Bi-weekly selected days:", biWeeklySelectedDays);

      // Convert day schedules to the format expected by the API
      const daySchedules: {
        [key: string]: { startTime: string; endTime: string };
      } = {};

      if (data.recurrence === "weekly" && data.weeklyStartTime && data.weeklyEndTime) {
        // For weekly, apply the same start/end time to all 7 days
        DAYS_OF_WEEK.forEach((day) => {
          daySchedules[day.key] = {
            startTime: data.weeklyStartTime!,
            endTime: data.weeklyEndTime!,
          };
        });
      } else if (data.recurrence === "custom" && data.daySchedules) {
        Object.entries(data.daySchedules).forEach(([day, schedule]) => {
          if (schedule && selectedDays.has(day)) {
            // Time input already returns 24-hour format (HH:MM)
            daySchedules[day] = {
              startTime: schedule.startTime,
              endTime: schedule.endTime,
            };
          }
        });
      } else if (data.recurrence === "bi-weekly" && data.biWeeklySelectedDays && data.biWeeklyStartTime && data.biWeeklyEndTime) {
        // For bi-weekly, apply the same start/end time to all selected days
        data.biWeeklySelectedDays.forEach((day) => {
          daySchedules[day] = {
            startTime: data.biWeeklyStartTime!,
            endTime: data.biWeeklyEndTime!,
          };
        });
      }

      console.log("🔵 Day schedules:", daySchedules);

      // Validate that daySchedules is not empty
      if (Object.keys(daySchedules).length === 0) {
        toast.error("Please select at least one day with valid start and end times");
        return;
      }

      // Always POST to /scheduled-courses API with courseId in payload
      const payload = {
        ...(courseId && { courseId }), // Include courseId if provided
        courseName: data.courseName,
        instructorId: data.instructor,
        startDate: data.startDate,
        endDate: data.endDate,
        recurrence: data.recurrence,
        daySchedules,
        ...(data.registrationStartDate && data.registrationStartDate.trim() && {
          registrationStartDate: data.registrationStartDate,
        }),
        ...(data.registrationEndDate && data.registrationEndDate.trim() && {
          registrationEndDate: data.registrationEndDate,
        }),
        ...(data.totalCourseDurationWeeks !== undefined && {
          totalCourseDurationWeeks: data.totalCourseDurationWeeks,
        }),
        ...(data.recurrence === "custom" &&
          data.customInterval && {
            customRecurrenceConfig: {
              interval: data.customInterval,
              pattern: "custom",
            },
          }),
      };

      console.log("🔵 Final payload:", payload);

      if (isEditMode && existingScheduledCourse) {
        // Update existing scheduled course
        console.log("🔵 PUT /scheduled-courses");
        console.log("🔵 Payload:", payload);
        
        await updateScheduledCourseMutation.mutateAsync({
          scheduledCourseId: existingScheduledCourse.scheduledCourseId,
          courseId: courseId || existingScheduledCourse.courseId,
          ...payload,
        });
      } else {
        // Create new scheduled course
        console.log("🔵 POST /scheduled-courses");
        console.log("🔵 Payload:", payload);

        await createScheduledCourseMutation.mutateAsync(payload);
      }

      // Reset form and close modal
      reset();
      setSelectedDays(new Set());
      setBiWeeklySelectedDays(new Set());
      onOpenChange(false);

      if (onSuccess) {
        onSuccess();
      }
    } catch (error: any) {
      // Error is already handled by the mutation's onError handler
      // This catch block is just to prevent unhandled promise rejection
      console.error("Error in onSubmit:", error);
      // Show additional error message if mutation error handler didn't catch it
      if (!error?.response) {
        toast.error("Failed to save scheduled course. Please check all required fields and try again.");
      }
    }
  };

  const handleCancel = () => {
    reset();
    setSelectedDays(new Set());
    setBiWeeklySelectedDays(new Set());
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            {isEditMode ? "Edit Scheduled Course" : "Scheduled Instructor-Led Course"}
          </DialogTitle>
          <p className="text-sm text-gray-500 mt-1">
            Easily configure recurring classes with flexible dates, times, and
            patterns.
          </p>
        </DialogHeader>

        <form 
          onSubmit={handleSubmit(onSubmit as any, (errors) => {
            console.log("🔴 Form validation errors:", errors);
            
            // Show specific error messages for better user experience
            const errorMessages: string[] = [];
            
            // Check for field-level errors
            if (errors.courseName) {
              errorMessages.push(`Course Name: ${errors.courseName.message || "Required"}`);
            }
            if (errors.instructor) {
              errorMessages.push(`Instructor: ${errors.instructor.message || "Required"}`);
            }
            if (errors.startDate) {
              errorMessages.push(`Start Date: ${errors.startDate.message || "Required"}`);
            }
            if (errors.endDate) {
              errorMessages.push(`End Date: ${errors.endDate.message || "Required"}`);
            }
            if (errors.recurrence) {
              errorMessages.push(`Recurrence: ${errors.recurrence.message || "Required"}`);
            }
            
            // Check for recurrence-specific errors
            if (errors.weeklyStartTime) {
              errorMessages.push(`Weekly Start Time: ${errors.weeklyStartTime.message || "Required"}`);
            }
            if (errors.weeklyEndTime) {
              errorMessages.push(`Weekly End Time: ${errors.weeklyEndTime.message || "Required"}`);
            }
            if (errors.biWeeklyStartTime) {
              errorMessages.push(`Bi-weekly Start Time: ${errors.biWeeklyStartTime.message || "Required"}`);
            }
            if (errors.biWeeklyEndTime) {
              errorMessages.push(`Bi-weekly End Time: ${errors.biWeeklyEndTime.message || "Required"}`);
            }
            if (errors.biWeeklySelectedDays) {
              errorMessages.push(`Bi-weekly Days: ${errors.biWeeklySelectedDays.message || "Exactly 2 days required"}`);
            }
            if (errors.daySchedules) {
              errorMessages.push(`Day Schedules: ${errors.daySchedules.message || "At least one day with times required"}`);
            }
            if (errors.weeklyDurationStartDate) {
              errorMessages.push(`Weekly Duration Start: ${errors.weeklyDurationStartDate.message || "Required"}`);
            }
            if (errors.weeklyDurationEndDate) {
              errorMessages.push(`Weekly Duration End: ${errors.weeklyDurationEndDate.message || "Required"}`);
            }
            if (errors.registrationStartDate) {
              errorMessages.push(`Registration Start: ${errors.registrationStartDate.message || "Required"}`);
            }
            if (errors.registrationEndDate) {
              errorMessages.push(`Registration End: ${errors.registrationEndDate.message || "Required"}`);
            }
            
            // Show the first error or a generic message
            if (errorMessages.length > 0) {
              toast.error(errorMessages[0] || "Please fill in all required fields correctly");
            } else {
              toast.error("Please fill in all required fields correctly");
            }
          })} 
          className="space-y-6 py-4"
        >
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
                  <>
                    <Input {...field} value={field.value || ""} placeholder="Enter" className="mt-1" />
                    {errors.courseName && (
                      <p className="text-sm text-red-500 mt-1">{errors.courseName.message}</p>
                    )}
                  </>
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
                  <>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="mt-1 w-full">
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
                    {errors.instructor && (
                      <p className="text-sm text-red-500 mt-1">{errors.instructor.message}</p>
                    )}
                  </>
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
                    <Input {...field} type="date" value={field.value || ""} className="pl-10" />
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
                    <Input {...field} type="date" value={field.value || ""} className="pl-10" />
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

          {/* Weekly Duration - Show only when Weekly is selected */}
          {watch("recurrence") === "weekly" && (
            <div>
              <Label className="text-sm font-medium">Weekly Duration</Label>
              <div className="grid grid-cols-2 gap-6 mt-3">
                <div>
                  <Label
                    htmlFor="weeklyDurationStartDate"
                    className="text-sm font-medium"
                  >
                    Start Date
                  </Label>
                  <Controller
                    name="weeklyDurationStartDate"
                    control={control}
                    render={({ field }) => (
                      <div className="relative mt-1">
                        <Input {...field} type="date" value={field.value || ""} className="pl-10" />
                        <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      </div>
                    )}
                  />
                </div>
                <div>
                  <Label
                    htmlFor="weeklyDurationEndDate"
                    className="text-sm font-medium"
                  >
                    End Date
                  </Label>
                  <Controller
                    name="weeklyDurationEndDate"
                    control={control}
                    render={({ field }) => (
                      <div className="relative mt-1">
                        <Input {...field} type="date" value={field.value || ""} className="pl-10" />
                        <CalendarIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                      </div>
                    )}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Time Fields - Show only when Weekly is selected */}
          {watch("recurrence") === "weekly" && (
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="weeklyStartTime" className="text-sm font-medium">
                  Start Time
                </Label>
                <Controller
                  name="weeklyStartTime"
                  control={control}
                  render={({ field }) => (
                    <div className="relative mt-1">
                      <Input {...field} type="time" value={field.value || ""} className="pl-8" />
                      <ClockIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  )}
                />
              </div>
              <div>
                <Label htmlFor="weeklyEndTime" className="text-sm font-medium">
                  End Time
                </Label>
                <Controller
                  name="weeklyEndTime"
                  control={control}
                  render={({ field }) => (
                    <div className="relative mt-1">
                      <Input {...field} type="time" value={field.value || ""} className="pl-8" />
                      <ClockIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  )}
                />
              </div>
            </div>
          )}

          {/* Bi-Weekly On - Show only when Bi-Weekly is selected */}
          {watch("recurrence") === "bi-weekly" && (
            <div>
              <Label className="text-sm font-medium">Bi-Weekly On</Label>
              <div className="flex gap-4 mt-3">
                {DAYS_OF_WEEK.map((day) => (
                  <div key={day.key} className="flex items-center space-x-2">
                    <Checkbox
                      id={`bi-weekly-${day.key}`}
                      checked={biWeeklySelectedDays.has(day.key)}
                      onCheckedChange={() => handleBiWeeklyDayToggle(day.key)}
                    />
                    <Label
                      htmlFor={`bi-weekly-${day.key}`}
                      className="text-sm font-medium"
                    >
                      {day.short}
                    </Label>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Time Fields - Show only when Bi-Weekly is selected */}
          {watch("recurrence") === "bi-weekly" && (
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label htmlFor="biWeeklyStartTime" className="text-sm font-medium">
                  Start Time
                </Label>
                <Controller
                  name="biWeeklyStartTime"
                  control={control}
                  render={({ field }) => (
                    <div className="relative mt-1">
                      <Input {...field} type="time" value={field.value || ""} className="pl-8" />
                      <ClockIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  )}
                />
              </div>
              <div>
                <Label htmlFor="biWeeklyEndTime" className="text-sm font-medium">
                  End Time
                </Label>
                <Controller
                  name="biWeeklyEndTime"
                  control={control}
                  render={({ field }) => (
                    <div className="relative mt-1">
                      <Input {...field} type="time" value={field.value || ""} className="pl-8" />
                      <ClockIcon className="absolute left-2 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  )}
                />
              </div>
            </div>
          )}

          {/* Days of the Week - Show only when Custom is selected */}
          {watch("recurrence") === "custom" && (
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
                                <Input {...field} type="time" value={field.value || ""} className="pl-8" />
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
                                <Input {...field} type="time" value={field.value || ""} className="pl-8" />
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
          )}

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
                  <Input {...field} type="datetime-local" value={field.value || ""} className="mt-1" />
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
                  <Input {...field} type="datetime-local" value={field.value || ""} className="mt-1" />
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
          <div className="flex justify-end gap-3 pt-6">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={
                createScheduledCourseMutation.isPending ||
                updateScheduledCourseMutation.isPending
              }
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={
                createScheduledCourseMutation.isPending ||
                updateScheduledCourseMutation.isPending
              }
              className="bg-blue-600 hover:bg-blue-700"
            >
              {(createScheduledCourseMutation.isPending ||
                updateScheduledCourseMutation.isPending) ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  {isEditMode ? "Updating..." : "Saving..."}
                </>
              ) : (
                isEditMode ? "Update Scheduled" : "Save Scheduled"
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
