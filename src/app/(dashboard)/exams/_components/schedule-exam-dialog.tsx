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
import { useExamBooking } from "@/hooks/use-exam-booking";
import { AvailableExamsApiService } from "@/services/available-exams-api";
import { learnerCoursesApi } from "@/services/learner-courses-api";
import { TimeslotsApiService } from "@/services/timeslots-api";
import { useQuery } from "@tanstack/react-query";
import { AlertCircle, Calendar, Clock, Lightbulb } from "lucide-react";
import { useEffect, useState } from "react";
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
}

export default function ScheduleExamDialog({
  title,
  description,
  showPaymentNotice,
  children,
  defaultSelectedCourse,
}: ScheduleExamDialogProps) {
  const [selectedCourse, setSelectedCourse] = useState<string>(
    defaultSelectedCourse || ""
  );
  const [selectedExam, setSelectedExam] = useState<string>("");
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>("");
  const [open, setOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    course?: string;
    exam?: string;
    timeslot?: string;
  }>({});

  // Clear form when dialog is closed
  useEffect(() => {
    if (!open) {
      setSelectedCourse(defaultSelectedCourse || "");
      setSelectedExam("");
      setSelectedTimeSlot("");
      setValidationErrors({});
    }
  }, [open, defaultSelectedCourse]);

  // Fetch learner's enrolled courses with fresh data (no caching)
  const {
    data: coursesData,
    isLoading: isLoadingCourses,
    error: coursesError,
  } = useQuery({
    queryKey: ["schedule-dialog-courses", open],
    queryFn: () => learnerCoursesApi.getCourses(),
    enabled: open,
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't cache data
    retry: (failureCount, error: any) => {
      if (error?.response?.status === 403 || error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });

  console.log("🔍 Debug courses:", {
    coursesData,
    coursesCount: coursesData?.courses?.length,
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
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't cache data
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
        // Fetch all timeslots (all pages) by default
        const response = await TimeslotsApiService.getTimeslotsByCourse(
          selectedCourse,
          true // fetchAll = true
        );
        console.log("📅 Raw timeslots response:", response);
        
        // Format timeslots for UI display
        const formattedSlots = response.map((timeslot: any) => {
          // Combine date and time for display
          const startDateTime = new Date(`${timeslot.date}T${timeslot.startTime}`);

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
        return cleanFormattedSlots;
      } catch (error) {
        console.error("❌ Error fetching timeslots:", error);
        throw error;
      }
    },
    enabled: open && !!selectedCourse,
    staleTime: 0, // Always consider data stale
    gcTime: 0, // Don't cache data
  });

  // Filter timeslots for the selected exam
  const timeslots = selectedExam
    ? allTimeslots.filter((slot: any) => slot.examId === selectedExam)
    : [];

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

  // Transform courses data for dropdown
  const courses = coursesData?.courses.map((course: any) => ({
    value: course.courseId,
    label: course.title,
  }));

  console.log("🔍 Debug courses dropdown:", {
    courses: courses?.slice(0, 3), // Show first 3 for debugging
    selectedCourse,
    selectedCourseType: typeof selectedCourse,
    courseData: coursesData?.courses?.find(c => c.courseId === selectedCourse),
    allCourseIds: coursesData?.courses?.map(c => c.courseId)
  });

  // Handle defaultSelectedCourse - it might be a title instead of courseId
  useEffect(() => {
    if (
      defaultSelectedCourse &&
      coursesData &&
      coursesData.courses.length > 0
    ) {
      // Check if defaultSelectedCourse is already a courseId
      const courseById = coursesData?.courses.find(
        (course: any) => course.courseId === defaultSelectedCourse
      );
      if (courseById) {
        setSelectedCourse(defaultSelectedCourse);
      } else {
        // Try to find by title
        const courseByTitle = coursesData?.courses.find(
          (course: any) => course.title === defaultSelectedCourse
        );
        if (courseByTitle) {
          setSelectedCourse(courseByTitle.courseId);
        }
      }
    }
  }, [defaultSelectedCourse, coursesData]);

  // Reset selected exam and timeslot when course changes
  useEffect(() => {
    setSelectedExam("");
    setSelectedTimeSlot("");
  }, [selectedCourse]);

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
      timeslotsCount: timeslots.length
    });
  }, [selectedCourse, selectedExam, selectedTimeSlot, allTimeslots, timeslots]);

  // Auto-select first available timeslot when timeslots load
  useEffect(() => {
    if (timeslots.length > 0 && !selectedTimeSlot) {
      const firstAvailableSlot = timeslots.find(
        (slot: any) => slot.isAvailable
      );
      if (firstAvailableSlot) {
        setSelectedTimeSlot(firstAvailableSlot.value);
      }
    }
  }, [timeslots, selectedTimeSlot]);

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

    if (!selectedExam) {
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
      const selectedTimeslotData = timeslots.find(
        (slot: any) => slot.value === selectedTimeSlot
      );
      const actualTimeslotId =
        selectedTimeslotData?.timeslotId || selectedTimeSlot;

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

      // Close dialog on successful booking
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
      console.error("Booking confirmation failed:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-2xl w-[95vw] sm:w-full max-h-[90vh] flex flex-col overflow-hidden">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {/* Scrollable content area */}
        <div className="flex-1 overflow-y-auto space-y-4 px-1 py-2 scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-transparent">
          {/* Added px-1 for scrollbar spacing */}
          {isLoadingCourses ? (
            <Skeleton className="h-10 w-full" />
          ) : coursesError ? (
            <div className="text-sm text-red-500 p-3 bg-red-50 rounded-md">
              Failed to load your enrolled courses. Please try again.
            </div>
          ) : (
            <div className="space-y-1">
              <Select
                value={selectedCourse}
                onValueChange={(value) => setSelectedCourse(value)}
                disabled={!!defaultSelectedCourse}
                defaultValue={defaultSelectedCourse}
              >
                <SelectTrigger
                  className={`min-w-55 ${
                    validationErrors.course ? "border-red-500" : ""
                  }`}
                >
                  <SelectValue placeholder="Select a course" />
                </SelectTrigger>
                <SelectContent>
                  {courses?.length === 0 ? (
                    <SelectItem value="no-courses" disabled>
                      No enrolled courses found
                    </SelectItem>
                  ) : (
                    courses?.map((course: any) => (
                      <SelectItem key={course.value} value={course.value}>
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
                      availableExams: availableExams.map(e => ({ id: e.examId, title: e.title }))
                    });
                    setSelectedExam(value);
                  }}
                >
                  {availableExams.map((exam) => (
                    <QuizRadioGroupItem
                      className={`p-3 text-left transition-all hover:bg-gray-50 ${
                        validationErrors.exam ? "border-red-200" : ""
                      } ${availableExams.length > 1 ? "mx-1 mb-1" : ""}`}
                      key={exam.examId}
                      value={exam.examId}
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

          {/* Exam time slot */}
          <p className="font-medium">Exam time slot</p>
          
          {/* Debug button for testing API */}
          {selectedCourse && (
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
          )}
          
          {!selectedCourse || !selectedExam ? (
            <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md text-center">
              Please select a course and exam first to view available timeslots
            </div>
          ) : isLoadingTimeslots ? (
            <div className="grid grid-cols-2 gap-2">
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <Skeleton className="h-16 w-full" />
              <div className="col-span-2 text-center text-sm text-gray-500 mt-2">
                Fetching all available timeslots... This may take a moment.
              </div>
            </div>
          ) : timeslotsError ? (
            <div className="text-sm text-red-500 p-3 bg-red-50 rounded-md">
              Failed to load exam timeslots for this course. Please try again.
            </div>
          ) : timeslots.length === 0 ? (
            <div className="text-sm text-gray-500 p-4 bg-gray-50 rounded-md text-center">
              No timeslots available for the selected exam
            </div>
          ) : (
            <div className="space-y-2">
              {/* Timeslots summary */}
              <div className="text-sm text-gray-600 text-center p-2 bg-blue-50 rounded-md">
                Found {timeslots.length} available timeslot{timeslots.length !== 1 ? 's' : ''} for this exam
                <div className="text-xs text-gray-500 mt-1">
                  Showing all available timeslots (sorted by date and time)
                </div>
              </div>
              
              <div
                className={`grid grid-cols-1 sm:grid-cols-2 gap-2 ${
                  timeslots.length > 4
                    ? "max-h-40 overflow-y-auto pr-2 py-1"
                    : ""
                }`}
                style={
                  timeslots.length > 4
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
                  {timeslots.map((option: any) => (
                    <QuizRadioGroupItem
                      className={`py-3 px-3 transition-all hover:bg-gray-50 ${
                        !option.isAvailable
                          ? "opacity-50 cursor-not-allowed"
                          : ""
                      } ${validationErrors.timeslot ? "border-red-200" : ""} ${
                        timeslots.length > 4 ? "mx-1 mb-1" : ""
                      }`}
                      key={option.value}
                      value={option.value}
                      disabled={!option.isAvailable}
                    >
                      <span className="font-medium text-xs">
                        {option.label}
                      </span>
                      {!option.isAvailable && (
                        <span className="text-xs text-red-500 block mt-1">
                          Unavailable
                        </span>
                      )}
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
              isLoadingCourses ||
              isLoadingExams ||
              isLoadingTimeslots
            }
          >
            {examBookingMutation.isPending ? "Booking..." : "Confirm"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
