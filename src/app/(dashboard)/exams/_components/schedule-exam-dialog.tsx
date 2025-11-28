"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  QuizRadioGroup,
  QuizRadioGroupItem,
} from "@/components/ui/quiz-radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useAvailableTimeslots, useExamBooking, useRescheduleExam } from "@/hooks/use-exam-booking";
import { AvailableExamsApiService } from "@/services/available-exams-api";
import { learnerCoursesApi } from "@/services/learner-courses-api";
import { TimeslotsApiService } from "@/services/timeslots-api";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Calendar, Clock, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
import { parseTimeString } from "@/lib/timeslot-utils";
import { toast } from "sonner";

// const timeSlots = [
//   {
//     label: "13 June | 09:00 AM",
//     value: "13 June | 09:00 AM",
//   },
//   {
//     label: "14 June | 10:00 AM",
//     value: "14 June | 10:00 AM",
//   },
//   {
//     label: "15 June | 11:00 AM",
//     value: "15 June | 11:00 AM",
//   },
// ];

interface ScheduleExamDialogProps {
  title: string;
  description?: string;
  showPaymentNotice?: boolean;
  children: React.ReactNode;
  defaultSelectedCourse?: string;
  defaultSelectedExam?: string; // For rescheduling: this is the examId to show details
  defaultSelectedBookingId?: string; // For rescheduling: this is the bookingId to call API
  isReschedule?: boolean; // New prop to indicate if this is a reschedule
}

export default function ScheduleExamDialog({
  title,
  description,
  showPaymentNotice,
  children,
  defaultSelectedCourse,
  defaultSelectedExam,
  defaultSelectedBookingId,
  isReschedule,
}: ScheduleExamDialogProps) {
  const [selectedCourse, setSelectedCourse] = useState<string>(
    defaultSelectedCourse || ""
  );
  const [selectedExam, setSelectedExam] = useState<string>(
    defaultSelectedExam || ""
  );
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [rescheduleReason, setRescheduleReason] = useState<string>("");
  const [validationErrors, setValidationErrors] = useState<{
    course?: string;
    exam?: string;
    timeslot?: string;
  }>({});

  // Clear form when dialog is closed
  useEffect(() => {
    if (!open) {
      setSelectedCourse(defaultSelectedCourse || "");
      setSelectedExam(defaultSelectedExam || "");
      setSelectedTimeSlot("");
      setRescheduleReason("");
      setValidationErrors({});
    }
  }, [open, defaultSelectedCourse, defaultSelectedExam]);

  // Ensure selectedCourse is never undefined
  useEffect(() => {
    if (selectedCourse === undefined) {
      setSelectedCourse("");
    }
  }, [selectedCourse]);

  // Fetch enrolled courses list with fresh data (no caching)
  const {
    data: coursesResponse,
    isLoading: isLoadingCourses,
    error: coursesError,
  } = useQuery({
    queryKey: ["schedule-dialog-courses", open],
    queryFn: () => learnerCoursesApi.getCourses({ tab: 'enrolled' }),
    enabled: open,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 403 || error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });

  // Extract courses data from the response
  const coursesData = coursesResponse?.courses || [];

  console.log("🔍 Debug courses:", {
    coursesData,
    coursesCount: coursesData?.length,
    coursesError
  });

  // Fetch available exams for the selected course with fresh data (no caching)
  const {
    data: availableExams = [],
    isLoading: isLoadingExams,
    error: examsError,
  } = useQuery({
    queryKey: ["schedule-dialog-exams", selectedCourse, open],
    queryFn: () =>
      AvailableExamsApiService.getAvailableExams({ courseId: selectedCourse }),
    enabled: open && !!selectedCourse,
    staleTime: 2 * 60 * 1000, // Cache for 2 minutes
    gcTime: 5 * 60 * 1000, // Keep in cache for 5 minutes
  });

  console.log("🔍 Debug available exams:", {
    selectedCourse,
    availableExamsCount: availableExams.length,
    availableExams: availableExams.map(e => ({ 
      examId: e.examId, 
      title: e.title,
      type: typeof e.examId 
    })),
    examsError
  });

  // Fetch timeslots for the selected course with fresh data (no caching)
  const {
    data: allTimeslots = [],
    isLoading: isLoadingTimeslots,
    error: timeslotsError,
  } = useQuery({
    queryKey: ["schedule-dialog-timeslots", selectedCourse, open],
    queryFn: async () => {
      console.log("🔍 Fetching timeslots for course:", selectedCourse);
      try {
        // Fetch only first page of timeslots to reduce API calls
        const response = await TimeslotsApiService.getTimeslotsByCourse(
          selectedCourse,
          false // fetchAll = false - only first page
        );
        console.log("📅 Raw timeslots response:", response);
        console.log("📅 Raw timeslots response length:", response.length);
        
        // Format timeslots for UI display
        const formattedSlots = response.map((timeslot: any) => {
          console.log("🔍 Processing timeslot:", timeslot);
          
            // Combine date and time for display using parseTimeString to avoid
            // malformed concatenation when `timeslot.date` already includes
            // a timestamp.
            const baseDate = new Date(timeslot.date);
            const startDateTime = parseTimeString(timeslot.startTime, baseDate);

            // Format date as "20 August"
            const formattedDate = startDateTime.toLocaleDateString("en-US", {
              day: "numeric",
              month: "long",
            });

            // Format time as "09:07 PM"
            const formattedTime = startDateTime.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
            });

          const label = `${formattedDate} | ${formattedTime}`;
          const value = `${timeslot.examId}-${timeslot.timeslotId}`;

          return {
            label,
            value,
            examId: timeslot.examId,
            timeslotId: timeslot.timeslotId,
            isAvailable: timeslot.status === "available",
            startDateTime, // Keep the date object for sorting
          };
        });
        
        // Sort timeslots by date and time (earliest first)
        formattedSlots.sort((a, b) => a.startDateTime.getTime() - b.startDateTime.getTime());
        
        // Remove the startDateTime from the final result to keep it clean
        const cleanFormattedSlots = formattedSlots.map(({ startDateTime, ...slot }) => slot);
        
        console.log("🎯 Formatted and sorted timeslots:", cleanFormattedSlots);
        console.log("🎯 Final timeslots count:", cleanFormattedSlots.length);
        return cleanFormattedSlots;
      } catch (error) {
        console.error("❌ Error fetching timeslots:", error);
        throw error;
      }
    },
    enabled: open && !!selectedCourse && !isReschedule, // Only fetch course timeslots for new bookings
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
    gcTime: 10 * 60 * 1000, // Keep in cache for 10 minutes
  });

  // Fetch available timeslots when rescheduling
  const {
    data: availableTimeslotsData,
    isLoading: isLoadingAvailableTimeslots,
    error: availableTimeslotsError,
  } = useAvailableTimeslots(
    defaultSelectedBookingId || "",
    open && isReschedule && !!defaultSelectedBookingId
  );

  // Debug logging for reschedule timeslots
  console.log("🔍 Debug reschedule timeslots:", {
    isReschedule,
    defaultSelectedBookingId,
    availableTimeslotsData,
    availableTimeslotsDataType: typeof availableTimeslotsData,
    hasData: !!availableTimeslotsData,
    hasAvailableTimeslots: !!availableTimeslotsData?.availableTimeslots,
    availableTimeslotsCount: availableTimeslotsData?.availableTimeslots?.length || 0,
    isLoadingAvailableTimeslots,
    availableTimeslotsError,
  });

  // Filter timeslots for the selected exam (only for new bookings)
  const timeslots = selectedExam && !isReschedule
    ? allTimeslots.filter((slot: any) => {
        console.log("🔍 Filtering timeslot:", {
          slotExamId: slot.examId,
          selectedExam,
          matches: slot.examId === selectedExam
        });
        return slot.examId === selectedExam;
      })
    : [];

  // For rescheduling, use the reschedule timeslots data (already filtered by API)
  const rescheduleTimeslots = availableTimeslotsData?.availableTimeslots || [];
  
  // Format reschedule timeslots to match the expected structure
  const formattedRescheduleTimeslots = rescheduleTimeslots.map((slot: any) => {
    const baseDate = new Date(slot.date);
    const startDateTime = parseTimeString(slot.startTime, baseDate);

    // Format date as "20 August"
    const formattedDate = startDateTime.toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
    });

    // Format time as "09:07 PM"
    const formattedTime = startDateTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });

    const label = `${formattedDate} | ${formattedTime}`;
    const value = slot.timeslotId; // For rescheduling, use timeslotId directly

    return {
      label,
      value,
      examId: selectedExam, // Use the selected exam ID
      timeslotId: slot.timeslotId,
      isAvailable: slot.availableSpots > 0,
      startDateTime, // Keep the date object for sorting
      availableSpots: slot.availableSpots,
      maxCapacity: slot.maxCapacity,
      currentBookings: slot.currentBookings,
    };
  });
  
  // Sort reschedule timeslots by date and time (earliest first)
  formattedRescheduleTimeslots.sort((a: any, b: any) => a.startDateTime.getTime() - b.startDateTime.getTime());
  
  // Remove the startDateTime from the final result to keep it clean
  const cleanFormattedRescheduleTimeslots = formattedRescheduleTimeslots.map(({ startDateTime, ...slot }: any) => slot);
  
  // Debug logging for formatted timeslots
  console.log("🔍 Debug formatted reschedule timeslots:", {
    rescheduleTimeslotsCount: rescheduleTimeslots.length,
    formattedRescheduleTimeslotsCount: formattedRescheduleTimeslots.length,
    cleanFormattedRescheduleTimeslotsCount: cleanFormattedRescheduleTimeslots.length,
    sampleFormattedSlot: cleanFormattedRescheduleTimeslots[0],
    allFormattedSlots: cleanFormattedRescheduleTimeslots,
  });
  
  // Determine which timeslots to show based on operation type
  const displayTimeslots = isReschedule ? cleanFormattedRescheduleTimeslots : timeslots;
  const isLoadingDisplayTimeslots = isReschedule ? isLoadingAvailableTimeslots : isLoadingTimeslots;
  const displayTimeslotsError = isReschedule ? availableTimeslotsError : timeslotsError;

  // Debug logging for final display timeslots
  console.log("🔍 Debug final display timeslots:", {
    isReschedule,
    displayTimeslotsCount: displayTimeslots.length,
    displayTimeslots: displayTimeslots,
    isLoadingDisplayTimeslots,
    displayTimeslotsError,
  });

  console.log("🔍 Debug timeslots filtering:", {
    selectedExam,
    examData: availableExams.find(e => e.examId === selectedExam),
    allTimeslotsCount: allTimeslots.length,
    allTimeslots: allTimeslots.slice(0, 3), // Show first 3 for debugging
    filteredTimeslotsCount: timeslots.length,
    filteredTimeslots: timeslots,
    timeslotsError,
    // Debug the filtering logic
    firstTimeslotExamId: allTimeslots[0]?.examId,
    selectedExamType: typeof selectedExam,
    firstTimeslotExamIdType: typeof allTimeslots[0]?.examId,
    isEqual: allTimeslots[0]?.examId === selectedExam
  });

  // Exam booking mutation
  const examBookingMutation = useExamBooking();
  
  // Exam reschedule mutation
  const examRescheduleMutation = useRescheduleExam();

  // Transform courses data for dropdown
  const courses = coursesData?.map((course: any) => ({
    value: course.courseId,
    label: course.title,
  })) || [];

  console.log("🔍 Debug courses dropdown:", {
    courses: courses, // Show all courses
    selectedCourse,
    selectedCourseType: typeof selectedCourse,
    courseData: coursesData?.find(c => c.courseId === selectedCourse),
    allCourseIds: coursesData?.map(c => c.courseId)
  });

  // Handle defaultSelectedCourse - it might be a title instead of courseId
  useEffect(() => {
    if (
      defaultSelectedCourse &&
      coursesData &&
      coursesData.length > 0
    ) {
      // Check if defaultSelectedCourse is already a courseId
      const courseById = coursesData?.find(
        (course: any) => course.courseId === defaultSelectedCourse
      );
      if (courseById) {
        setSelectedCourse(defaultSelectedCourse);
      } else {
        // Try to find by title
        const courseByTitle = coursesData?.find(
          (course: any) => course.title === defaultSelectedCourse
        );
        if (courseByTitle) {
          setSelectedCourse(courseByTitle.courseId);
        }
      }
    }
  }, [defaultSelectedCourse, coursesData]);

  // Handle defaultSelectedExam for rescheduling
  useEffect(() => {
    if (
      defaultSelectedExam &&
      availableExams.length > 0 &&
      selectedCourse
    ) {
      // Check if the exam exists in available exams for the selected course
      const examExists = availableExams.find(
        (exam: any) => exam.examId === defaultSelectedExam
      );
      if (examExists) {
        setSelectedExam(defaultSelectedExam);
      }
    }
  }, [defaultSelectedExam, availableExams, selectedCourse]);

  // For rescheduling, automatically set the exam when timeslots data is available
  useEffect(() => {
    if (isReschedule && availableTimeslotsData?.currentTimeslot && !selectedExam) {
      // When rescheduling, we need to set the exam ID
      // Since we don't have the examId in the current timeslot, we'll use a fallback
      // This might need to be passed from the ExamCard component
      console.log("🔍 Auto-setting exam for rescheduling:", {
        availableTimeslotsData,
        selectedExam,
        defaultSelectedExam,
      });
      
      // For now, we'll use the defaultSelectedExam if available
      if (defaultSelectedExam) {
        setSelectedExam(defaultSelectedExam);
      }
    }
  }, [isReschedule, availableTimeslotsData, selectedExam, defaultSelectedExam]);

  // Reset selected exam and timeslot when course changes
  useEffect(() => {
    if (!isReschedule) {
      setSelectedExam("");
    }
    setSelectedTimeSlot("");
  }, [selectedCourse, isReschedule]);

  // Reset selected timeslot when exam changes
  useEffect(() => {
    setSelectedTimeSlot("");
  }, [selectedExam]);

  // Debug logging for selections
  useEffect(() => {
    console.log("🔍 Selection changed:", {
      selectedCourse,
      selectedExam,
      selectedTimeSlot,
      allTimeslotsCount: allTimeslots.length,
      timeslotsCount: timeslots.length,
      availableExamsCount: availableExams.length,
      availableExams: availableExams.map(e => ({ id: e.examId, title: e.title }))
    });
  }, [selectedCourse, selectedExam, selectedTimeSlot, allTimeslots, timeslots, availableExams]);

  // Auto-select first available timeslot when timeslots load
  useEffect(() => {
    if (displayTimeslots.length > 0 && !selectedTimeSlot) {
      const firstAvailableSlot = displayTimeslots.find(
        (slot: any) => slot.isAvailable
      );
      if (firstAvailableSlot) {
        setSelectedTimeSlot(firstAvailableSlot.value);
      }
    }
  }, [displayTimeslots, selectedTimeSlot]);

  // Clear validation errors when selections change
  useEffect(() => {
    if (selectedCourse && validationErrors.course) {
      setValidationErrors((prev) => ({ ...prev, course: undefined }));
    }
  }, [selectedCourse, validationErrors.course]);

  useEffect(() => {
    if (selectedExam && validationErrors.exam) {
      setValidationErrors((prev) => ({ ...prev, exam: undefined }));
    }
  }, [selectedExam, validationErrors.exam]);

  useEffect(() => {
    if (selectedTimeSlot && validationErrors.timeslot) {
      setValidationErrors((prev) => ({ ...prev, timeslot: undefined }));
    }
  }, [selectedTimeSlot, validationErrors.timeslot]);

  // Validation function
  const validateForm = (): boolean => {
    const errors: { course?: string; exam?: string; timeslot?: string } = {};

    if (!selectedCourse) {
      errors.course = "Please select a course";
    }

    // For rescheduling, exam selection is not required since it's pre-selected
    if (!isReschedule && !selectedExam) {
      errors.exam = "Please select an exam";
    }

    if (!selectedTimeSlot) {
      errors.timeslot = "Please select a time slot";
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // Handle booking confirmation
  const handleConfirmBooking = async () => {
    if (!validateForm()) {
      toast.error("Please complete all required fields", {
        description:
          "Course, exam, and time slot must all be selected to book an exam.",
      });
      return;
    }

    try {
      // Find the selected timeslot to get the actual timeslotId
      const selectedTimeslotData = displayTimeslots.find(
        (slot: any) => slot.value === selectedTimeSlot
      );
      const actualTimeslotId =
        selectedTimeslotData?.timeslotId || selectedTimeSlot;

      if (isReschedule) {
        // Handle rescheduling
        console.log("Reschedule request data:", {
          bookingId: defaultSelectedBookingId, // This should be the bookingId, not examId
          newTimeslotId: actualTimeslotId,
          rescheduleDetails: {
            reason: "User requested reschedule",
            notes: "Rescheduled through exam dashboard",
          },
        });

        // For rescheduling, we need the bookingId, not the examId
        // We'll need to pass this from the ExamCard component
        if (!defaultSelectedBookingId) {
          throw new Error("Booking ID is required for rescheduling");
        }

        await examRescheduleMutation.mutateAsync({
          bookingId: defaultSelectedBookingId, // This should actually be the bookingId
          newTimeslotId: actualTimeslotId,
          rescheduleDetails: {
            reason: rescheduleReason || "User requested reschedule",
            notes: "Rescheduled through exam dashboard",
          },
        });
      } else {
        // Handle new booking
        console.log("Booking request data:", {
          courseId: selectedCourse,
          examId: selectedExam,
          selectedTimeSlot: selectedTimeSlot,
          actualTimeslotId: actualTimeslotId,
          selectedTimeslotData: selectedTimeslotData,
        });

        await examBookingMutation.mutateAsync({
          courseId: selectedCourse,
          timeslotId: actualTimeslotId,
          examId: selectedExam,
        });
      }

      // Close dialog on successful booking/reschedule
      setOpen(false);

      // Reset form
      if (!defaultSelectedCourse) {
        setSelectedCourse("");
      }
      setSelectedExam("");
      setSelectedTimeSlot("");
      setValidationErrors({});
    } catch (error) {
      // Error is already handled by the mutation's onError callback
      console.error("Booking/reschedule confirmation failed:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl w-[95vw] sm:w-full max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>
            {isReschedule && defaultSelectedExam 
              ? `Reschedule ${availableExams.find(e => e.examId === defaultSelectedExam)?.title || 'Exam'}`
              : title
            }
          </DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto space-y-4 px-1 py-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
          {/* Added px-1 for scrollbar spacing */}
          {isLoadingCourses ? (
            <Skeleton className="h-10 w-full" />
          ) : coursesError ? (
            <div className="text-sm text-red-500 p-3 bg-red-50 rounded-md">
              Failed to load courses. Please try again.
            </div>
          ) : (
            <div className="space-y-1">
              <Select
                value={selectedCourse || ""}
                onValueChange={(value) => setSelectedCourse(value)}
                disabled={!!defaultSelectedCourse || isReschedule}
              >
                <SelectTrigger
                  className={`min-w-55 ${
                    validationErrors.course ? "border-red-500" : ""
                  }`}
                >
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>

                  {courses.length === 0 ? (
                    <SelectItem key="no-courses" value="no-courses" disabled>
                      No courses found
                    </SelectItem>
                  ) : (
                    courses.map((course: any, index: number) => (
                      <SelectItem key={`${course.value}-${index}`} value={course.value}>
                        {course.label}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              {validationErrors.course && (
                <div className="flex items-center gap-1 text-sm text-red-500">
                  <AlertCircle className="h-4 w-4" />
                  <span>{validationErrors.course}</span>
                </div>
              )}
            </div>
          )}

          {/* Exam Selection */}
          {!isReschedule && (
            <>
              <p className="font-medium">Select Exam</p>
              {!selectedCourse ? (
                <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md text-center">
                  Please select a course first to view available exams
                </div>
              ) : isLoadingExams ? (
                <Skeleton className="h-10 w-full" />
              ) : examsError ? (
                <div className="text-sm text-red-500 p-3 bg-red-50 rounded-md">
                  Failed to load available exams for this course. Please try again.
                </div>
              ) : availableExams.length === 0 ? (
                <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md text-center">
                  No exams available for this course
                </div>
              ) : (
                <div className="space-y-2">
                  {isReschedule && (
                    <div className="text-sm text-blue-600 p-3 bg-blue-50 rounded-md border border-blue-200">
                      <strong>Rescheduling:</strong> You are rescheduling your current exam. 
                      Only available time slots for this exam will be shown.
                      <div className="text-xs text-blue-500 mt-1">
                        ⚠️ Note: Exams can only be rescheduled if they are more than 24 hours away.
                      </div>
                    </div>
                  )}
                  {/* Conditionally apply scrolling only if there are multiple exams */}
                  <div
                    className={`grid gap-2 ${
                      availableExams.length > 1
                        ? "max-h-60 overflow-y-auto pr-2 py-1"
                        : ""
                    }`}
                    style={
                      availableExams.length > 1
                        ? {
                            scrollbarGutter: "stable",
                            paddingBottom: "4px",
                          }
                        : {}
                    }
                  >
                    <QuizRadioGroup
                      value={selectedExam}
                      onValueChange={(value) => {
                        console.log("🎯 Exam selected:", {
                          value,
                          type: typeof value,
                          previousValue: selectedExam,
                          availableExams: availableExams.map(e => ({ id: e.examId, title: e.title }))
                        });
                        // Ensure only one exam can be selected at a time
                        if (value !== selectedExam) {
                          setSelectedExam(value);
                        }
                      }}
                    >
                      {availableExams.map((exam, index) => (
                        <QuizRadioGroupItem
                          className={`p-3 text-left transition-all hover:bg-gray-50 ${
                            validationErrors.exam ? "border-red-200" : ""
                          } ${availableExams.length > 1 ? "mx-1 mb-1" : ""} ${
                            isReschedule && exam.examId !== defaultSelectedExam ? "opacity-50 cursor-not-allowed" : ""
                          }`}
                          key={`${exam.examId}-${index}`}
                          value={exam.examId}
                          disabled={isReschedule && exam.examId !== defaultSelectedExam}
                        >
                          <div className="flex flex-col space-y-2">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <h4 className="font-medium text-sm">
                                  {exam.title}
                                </h4>
                                <p className="text-xs text-gray-600 mt-1">
                                  {exam.description}
                                </p>
                              </div>
                              <div className="flex flex-col items-end space-y-1 ml-3">
                                <span className="text-xs px-2 py-1 bg-blue-100 text-blue-800 rounded-full">
                                  {exam.examCategory}
                                </span>
                                <span className="text-xs px-2 py-1 bg-gray-100 text-gray-700 rounded-full">
                                  {exam.examType}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <Clock className="h-3 w-3" />
                                <span>{exam.duration} mins</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>
                                  {new Date(exam.examDate).toLocaleDateString()}
                                </span>
                              </div>
                              <span>Pass: {exam.passingScore}%</span>
                              <span>
                                Attempts:{" "}
                                {exam.maxAttempts === -1
                                  ? "Unlimited"
                                  : exam.maxAttempts}
                              </span>
                            </div>
                          </div>
                        </QuizRadioGroupItem>
                      ))}
                    </QuizRadioGroup>
                  </div>
                  {validationErrors.exam && (
                    <div className="flex items-center gap-1 text-sm text-red-500">
                      <AlertCircle className="h-4 w-4" />
                      <span>{validationErrors.exam}</span>
                    </div>
                  )}
                </div>
              )}
            </>
          )}

          {/* Reschedule Header */}
          {isReschedule && (
            <div className="space-y-2">
              <p className="font-medium text-lg text-blue-600">Rescheduling Your Exam</p>
              <div className="text-sm text-blue-600 p-3 bg-blue-50 rounded-md border border-blue-200">
                <strong>Rescheduling:</strong> You are rescheduling your current exam. 
                Only available time slots for this exam will be shown.
                <div className="text-xs text-blue-500 mt-1">
                  ⚠️ Note: Exams can only be rescheduled if they are more than 24 hours away.
                </div>
              </div>
            </div>
          )}

          {/* Exam time slot */}
          <p className="font-medium">
            {isReschedule ? "Available Time Slots for Rescheduling" : "Exam time slot"}
          </p>
          
          {/* Reschedule Reason Input */}
          {isReschedule && (
            <div className="space-y-2">
              <p className="font-medium text-sm">Reason for Rescheduling (Optional)</p>
              <input
                type="text"
                placeholder="e.g., Schedule conflict, Personal emergency, etc."
                value={rescheduleReason}
                onChange={(e) => setRescheduleReason(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          )}

          {/* Current Timeslot Display for Rescheduling */}
          {isReschedule && availableTimeslotsData?.currentTimeslot && (
            <div className="space-y-2">
              <p className="font-medium text-sm">Current Timeslot</p>
              <div className="p-3 bg-gray-50 rounded-md border border-gray-200">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">
                    {parseTimeString(availableTimeslotsData.currentTimeslot.startTime, new Date(availableTimeslotsData.currentTimeslot.date)).toLocaleDateString("en-US", {
                      day: "numeric",
                      month: "long",
                      year: "numeric",
                    })}
                  </span>
                  <span className="text-gray-600">
                    {parseTimeString(availableTimeslotsData.currentTimeslot.startTime, new Date("2000-01-01")).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })} - {parseTimeString(availableTimeslotsData.currentTimeslot.endTime, new Date("2000-01-01")).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: true,
                    })}
                  </span>
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  You are rescheduling from this timeslot
                </div>
              </div>
            </div>
          )}
          
          {/* Debug button for testing API - Hidden */}
          {/* {selectedCourse && !isReschedule && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={async () => {
                console.log("🧪 Testing timeslots API manually...");
                try {
                  const response = await TimeslotsApiService.getTimeslotsByCourse(selectedCourse, true);
                  console.log("🧪 Manual API test result:", response);
                  
                  // Test filtering logic
                  const testExamId = "f4b72bee-8c5b-4450-a476-0bc0e5e46f19";
                  const filtered = response.filter(slot => slot.examId === testExamId);
                  console.log("🧪 Test filtering with hardcoded examId:", {
                    testExamId,
                    totalTimeslots: response.length,
                    filteredCount: filtered.length,
                    firstSlot: response[0],
                    firstSlotExamId: response[0]?.examId,
                    isEqual: response[0]?.examId === testExamId,
                    // Show some sample timeslots
                    sampleTimeslots: response.slice(0, 3).map(slot => ({
                      date: slot.date,
                      startTime: slot.startTime,
                      examId: slot.examId
                    }))
                  });
                  
                  // Show success message
                  toast.success(`Successfully fetched ${response.length} timeslots from all pages!`);
                } catch (error) {
                  console.error("🧪 Manual API test error:", error);
                  toast.error("Failed to fetch timeslots");
                }
              }}
              className="mb-2"
            >
              Test Timeslots API
            </Button>
          )} */}
          
          {!selectedCourse || (!isReschedule && !selectedExam) ? (
            <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md text-center">
              {!selectedCourse 
                ? "Please select a course first to view available timeslots"
                : "Please select a course and exam first to view available timeslots"
              }
            </div>
          ) : isLoadingDisplayTimeslots ? (
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <div className="col-span-2 text-center text-sm text-gray-500 mt-2">
                {isReschedule 
                  ? "Fetching available timeslots for rescheduling... This may take a moment."
                  : "Fetching all available timeslots... This may take a moment."
                }
              </div>
            </div>
          ) : displayTimeslotsError ? (
            <div className="text-sm text-red-500 p-3 bg-red-50 rounded-md">
              {isReschedule 
                ? "Failed to load available timeslots for rescheduling. Please try again."
                : "Failed to load exam timeslots for this course. Please try again."
              }
            </div>
          ) : displayTimeslots.length === 0 ? (
            <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md text-center">
              {isReschedule 
                ? "No timeslots available for rescheduling this exam. Please try again later or contact support."
                : "No timeslots available for the selected exam"
              }
            </div>
          ) : (
            <div className="space-y-2">
              {/* Timeslots summary */}
              <div className="text-sm text-gray-600 text-center p-2 bg-blue-50 rounded-md">
                {isReschedule 
                  ? `Found ${displayTimeslots.length} available time slot${displayTimeslots.length !== 1 ? 's' : ''} for rescheduling`
                  : `Found ${displayTimeslots.length} available timeslot${displayTimeslots.length !== 1 ? 's' : ''} for this exam`
                }
                <div className="text-xs text-gray-500 mt-1">
                  {isReschedule 
                    ? "Showing available time slots specifically for rescheduling your exam (sorted by date and time)"
                    : "Showing all available timeslots (sorted by date and time)"
                  }
                </div>
                {isReschedule && displayTimeslots.length > 0 && (
                  <div className="text-xs text-blue-600 mt-1 font-medium">
                    All timeslots shown are confirmed available for rescheduling
                  </div>
                )}
              </div>
              
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                  displayTimeslots.length > 4
                    ? "max-h-40 overflow-y-auto pr-2 py-1"
                    : ""
                }`}
                style={
                  displayTimeslots.length > 4
                    ? {
                        scrollbarGutter: "stable",
                        paddingBottom: "4px",
                      }
                    : {}
                }
              >
                <QuizRadioGroup
                  value={selectedTimeSlot}
                  onValueChange={(value) => setSelectedTimeSlot(value)}
                >
                  {displayTimeslots.map((option: any, index: number) => (
                    <QuizRadioGroupItem
                      className={`py-3 px-3 transition-all hover:bg-gray-50 ${
                        !option.isAvailable
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      } ${validationErrors.timeslot ? "border-red-200" : ""} ${
                        displayTimeslots.length > 4 ? "mx-1 mb-1" : ""
                      }`}
                      key={`${option.value}-${index}`}
                      value={option.value}
                      disabled={!option.isAvailable}
                    >
                      <div className="flex flex-col space-y-1">
                        <span className="font-medium text-xs">
                          {option.label}
                        </span>
                        {isReschedule && option.availableSpots !== undefined && (
                          <div className="text-xs text-gray-500">
                            <span className="text-green-600 font-medium">
                              {option.availableSpots} spots available
                            </span>
                            <span className="text-gray-400 ml-2">
                              ({option.currentBookings}/{option.maxCapacity} booked)
                            </span>
                          </div>
                        )}
                        {!option.isAvailable && (
                          <span className="text-xs text-red-500 block mt-1">
                            Unavailable
                          </span>
                        )}
                      </div>
                    </QuizRadioGroupItem>
                  ))}
                </QuizRadioGroup>
              </div>
              {validationErrors.timeslot && (
                <div className="flex items-center gap-1 text-sm text-red-500">
                  <AlertCircle className="h-4 w-4" />
                  <span>{validationErrors.timeslot}</span>
                </div>
              )}
            </div>
          )}
          {showPaymentNotice && (
            <div className="bg-tertiary p-3 rounded-lg mt-3 space-y-2">
              <h5 className="flex items-center gap-1 font-semibold">
                <Lightbulb className="size-4" />
                <span>Payment Notice</span>
              </h5>
              <p className="text-xs text-muted-foreground">
                Once you select confirm you will be redirected to payment
                processing. Please have you Exam Voucher or Credit Card
                available to complete the scheduling process.
              </p>
            </div>
          )}
        </div>
        {/* End of scrollable content area */}

        <DialogFooter className="flex-shrink-0 mt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            className="w-25"
            onClick={handleConfirmBooking}
            disabled={
              examBookingMutation.isPending ||
              examRescheduleMutation.isPending ||
              isLoadingCourses ||
              isLoadingExams ||
              isLoadingDisplayTimeslots
            }
          >
            {examBookingMutation.isPending || examRescheduleMutation.isPending
              ? (isReschedule ? "Rescheduling..." : "Booking...") 
              : (isReschedule ? "Confirm Reschedule" : "Confirm")
            }
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
