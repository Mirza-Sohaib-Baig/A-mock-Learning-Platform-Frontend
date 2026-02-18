"use client";

import {
    Alert,
    AlertDescription,
    AlertTitle,
} from "@/components/ui/alert";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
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
    Form,
    FormControl,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DatePicker } from "@/components/ui/date-picker";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import {
    useCreateTimeslot,
    useDeleteTimeslot,
    useExamTimeslots,
    useGenerateTimeslots,
    useUpdateTimeslot,
} from "@/hooks/use-exam-timeslots";
import {
    CreateTimeslotRequest,
    ExamTimeslot,
    GenerateTimeslotsRequest,
    TimeslotQueryParams,
} from "@/services/exam-timeslots-api";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    AlertTriangle,
    Calendar,
    Edit,
    Info,
    Plus,
    RefreshCw,
    Trash2,
    Users,
    Wand2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

// Custom hook for debouncing values
function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

// Client-side only wrapper to prevent hydration issues
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <>{children}</>;
}

interface TimeslotsSectionProps {
  examId?: string;
  examDuration?: number; // Duration in minutes from exam details
  examDate?: string; // Exam date from exam details (YYYY-MM-DD or ISO string)
}

// Form schemas
const createTimeslotSchema = z.object({
  date: z.string().min(1, "Date is required"),
  startTime: z.string().min(1, "Start time is required"),
  maxCapacity: z.preprocess(
    (val) =>
      val === "" || val === undefined
        ? undefined
        : (isNaN(Number(val)) ? undefined : Number(val)),
    z
      .number({ invalid_type_error: "Max capacity is required" })
      .min(1, "Max capacity must be at least 1")
  ),
  status: z.string().optional(),
});

const generateTimeslotsSchema = z.object({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  breakTime: z.number().min(0, "Break time cannot be negative").optional(),
  maxCapacity: z.preprocess(
    (val) =>
      val === "" || val === undefined
        ? undefined
        : typeof val === "number"
          ? val
          : Number(val),
    z
      .number({ required_error: "Please enter max capacity." })
      .min(1, "Max capacity must be at least 1. Please enter the number you need.")
  ),
  daysOfWeek: z.array(z.number()).min(1, "Select at least one day"),
});

type CreateTimeslotForm = z.infer<typeof createTimeslotSchema>;
type GenerateTimeslotsForm = z.infer<typeof generateTimeslotsSchema>;

// Helper function to convert date to YYYY-MM-DD format without timezone issues
const formatDateForInput = (date: Date | string): string => {
  // If it's already a date string in YYYY-MM-DD format, return it as is
  if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return date;
  }
  
  let dateObj: Date;
  if (typeof date === 'string') {
    // Parse ISO string or date string
    // If it's an ISO string with time, parse it and use local date
    // If it's just a date string, parse it as local date (not UTC)
    if (date.includes('T')) {
      dateObj = new Date(date);
    } else {
      // For date-only strings like "2026-01-17", parse as local date
      const [year, month, day] = date.split('-').map(Number);
      dateObj = new Date(year, month - 1, day);
    }
  } else {
    dateObj = date;
  }
  
  // Use local date components to avoid timezone shifts
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper function to get today's date in YYYY-MM-DD format
const getTodayDate = (): string => {
  const today = new Date();
  return formatDateForInput(today);
};

// Helper function to get tomorrow's date in YYYY-MM-DD format
const getTomorrowDate = (): string => {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return formatDateForInput(tomorrow);
};

// Helper function to get the minimum selectable date (exam date or today, whichever is later)
const getMinDate = (examDate?: string): string => {
  const today = getTodayDate();
  if (!examDate) {
    return today;
  }
  
  const examDateStr = formatDateForInput(examDate);
  // Return the later of the two dates
  return examDateStr >= today ? examDateStr : today;
};

// Format exam date for display (e.g. "Feb 17, 2026")
const formatDateForDisplay = (date: string): string => {
  const ymd = formatDateForInput(date);
  const [y, m, d] = ymd.split("-").map(Number);
  const dateObj = new Date(y, m - 1, d);
  return dateObj.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export function TimeslotsSection({ examId, examDuration, examDate }: TimeslotsSectionProps) {
  // Test if component is mounting
  useEffect(() => {
    // Component mounted
  }, [examId]);

  // Function to calculate end time based on start time and exam duration
  const calculateEndTime = (startTime: string): string => {
    if (!startTime || !examDuration) return "";
    
    const [hours, minutes] = startTime.split(':').map(Number);
    const startDate = new Date();
    startDate.setHours(hours, minutes, 0, 0);
    
    const endDate = new Date(startDate.getTime() + examDuration * 60 * 1000);
    return endDate.toTimeString().slice(0, 5);
  };

  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [editingTimeslot, setEditingTimeslot] = useState<ExamTimeslot | null>(
    null
  );

  // Query parameters with pagination and sorting
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);

  // Filter states
  const [dateFilter, setDateFilter] = useState<string>("");
  const [maxCapacityFilter, setMaxCapacityFilter] = useState<
    number | undefined
  >(undefined);
  const [sortBy, setSortBy] = useState<
    "date" | "startTime" | "endTime" | "maxCapacity" | "status" | "createdAt"
  >("startTime");
  const [sortOrder, setSortOrder] = useState<"ASC" | "DESC">("ASC");

  // Debounced filter values to prevent excessive API calls
  const debouncedDateFilter = useDebounce(dateFilter, 500);
  const debouncedMaxCapacityFilter = useDebounce(maxCapacityFilter, 500);

  // Build query params only with defined values
  const queryParams: TimeslotQueryParams = {
    page: currentPage,
    limit: pageSize,
    sortBy,
    sortOrder,
  };

  // Only add filters that have actual values
  if (debouncedDateFilter && debouncedDateFilter !== "") {
    queryParams.date = debouncedDateFilter;
  }

  if (debouncedMaxCapacityFilter && debouncedMaxCapacityFilter > 0) {
    queryParams.maxCapacity = debouncedMaxCapacityFilter;
  }

  // Hooks
  const {
    data: timeslotsResponse,
    isLoading,
    error,
    refetch,
  } = useExamTimeslots(examId, queryParams);

  // Extract timeslots and pagination data with proper error handling
  const timeslots = Array.isArray(timeslotsResponse?.data)
    ? timeslotsResponse.data
    : [];
  const pagination = timeslotsResponse?.meta;

  const createTimeslotMutation = useCreateTimeslot();
  const generateTimeslotsMutation = useGenerateTimeslots();
  const updateTimeslotMutation = useUpdateTimeslot();
  const deleteTimeslotMutation = useDeleteTimeslot();

  // Forms
  const createForm = useForm<CreateTimeslotForm>({
    resolver: zodResolver(createTimeslotSchema),
    defaultValues: {
      date: "",
      startTime: "",
      maxCapacity: "" as unknown as number,
      status: "available",
    },
  });

  // Reset page when examId, pageSize, or filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [
    examId,
    pageSize,
    debouncedDateFilter,
    debouncedMaxCapacityFilter,
    sortBy,
    sortOrder,
  ]);

  // Calculate default start date: use examDate if available, otherwise tomorrow
  const getDefaultStartDate = (): string => {
    if (examDate) {
      return formatDateForInput(examDate);
    }
    return getTomorrowDate();
  };

  // Calculate default end date: 7 days after start date
  const getDefaultEndDate = (): string => {
    const startDate = examDate ? new Date(examDate) : new Date();
    if (examDate) {
      startDate.setDate(startDate.getDate());
    } else {
      startDate.setDate(startDate.getDate() + 1);
    }
    const endDate = new Date(startDate);
    endDate.setDate(endDate.getDate() + 7);
    return formatDateForInput(endDate);
  };

  // Set default date values after component mounts to prevent hydration issues
  useEffect(() => {
    const defaultDate = getDefaultStartDate();
    const defaultStartTime = "09:00";

    createForm.setValue("date", defaultDate);
    createForm.setValue("startTime", defaultStartTime);
  }, [createForm, examDate]);

  const generateForm = useForm<GenerateTimeslotsForm>({
    resolver: zodResolver(generateTimeslotsSchema),
    defaultValues: {
      startDate: getDefaultStartDate(),
      endDate: getDefaultEndDate(),
      startTime: "09:00",
      endTime: "17:00",
      breakTime: 0,
      maxCapacity: 0,
      daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
    },
  });

  // Update form when examDate changes
  useEffect(() => {
    if (examDate) {
      const startDate = formatDateForInput(examDate);
      const endDate = getDefaultEndDate();
      generateForm.setValue("startDate", startDate);
      generateForm.setValue("endDate", endDate);
    }
  }, [examDate, generateForm]);

  const editForm = useForm<CreateTimeslotForm>({
    resolver: zodResolver(createTimeslotSchema),
    defaultValues: {
      startTime: "",
      maxCapacity: "" as unknown as number,
      status: "available",
    },
  });

  // Handlers
  const handleCreateTimeslot = (data: CreateTimeslotForm) => {
    if (!examId) {
      toast.error("Exam ID is required");
      return;
    }

    if (!examDuration) {
      toast.error("Exam duration is required. Please set the exam duration in the exam details tab.");
      return;
    }

    const calculatedEndTime = calculateEndTime(data.startTime);

    const timeslot: CreateTimeslotRequest = {
      date: data.date,
      startTime: data.startTime,
      endTime: calculatedEndTime,
      maxCapacity: data.maxCapacity,
      status: data.status || "available",
    };

    createTimeslotMutation.mutate(
      { examId, timeslot },
      {
        onSuccess: () => {
          setShowCreateDialog(false);
          createForm.reset();
        },
      }
    );
  };

  const handleGenerateTimeslots = (data: GenerateTimeslotsForm) => {
    if (!examId) {
      toast.error("Exam ID is required");
      return;
    }

    if (!examDuration) {
      toast.error("Exam duration is required. Please set the exam duration in the exam details tab.");
      return;
    }

    const request: GenerateTimeslotsRequest = {
      startDate: data.startDate,
      endDate: data.endDate,
      startTime: data.startTime,
      endTime: data.endTime,
      slotDuration: examDuration, // Use exam duration instead of form field
      breakTime: data.breakTime ?? 0,
      maxCapacity: data.maxCapacity,
      daysOfWeek: data.daysOfWeek,
    };

    generateTimeslotsMutation.mutate(
      { examId, request },
      {
        onSuccess: () => {
          setShowGenerateDialog(false);
          generateForm.reset();
        },
      }
    );
  };

  const handleUpdateTimeslot = (data: CreateTimeslotForm) => {
    if (!editingTimeslot) return;

    if (!examDuration) {
      toast.error("Exam duration is required. Please set the exam duration in the exam details tab.");
      return;
    }

    const calculatedEndTime = calculateEndTime(data.startTime);

    const updates: any = {
      date: data.date,
      startTime: data.startTime,
      endTime: calculatedEndTime,
      maxCapacity: data.maxCapacity,
      status: data.status || "available",
    };

    updateTimeslotMutation.mutate(
      {
        timeslotId: editingTimeslot.timeslotId,
        updates,
        examId: examId!,
      },
      {
        onSuccess: () => {
          setEditingTimeslot(null);
          editForm.reset();
        },
      }
    );
  };

  const [deletingTimeslot, setDeletingTimeslot] = useState<ExamTimeslot | null>(
    null
  );

  const handleDeleteTimeslot = (timeslot: ExamTimeslot) => {
    if (!examId) return;
    setDeletingTimeslot(timeslot);
  };

  const confirmDelete = () => {
    if (!deletingTimeslot || !examId) return;

    deleteTimeslotMutation.mutate({
      timeslotId: deletingTimeslot.timeslotId,
      examId,
    });
    setDeletingTimeslot(null);
  };

  // Reset all filters to default values
  const resetFilters = () => {
    setDateFilter("");
    setMaxCapacityFilter(undefined);
    setSortBy("startTime");
    setSortOrder("ASC");
    setCurrentPage(1);
  };

  // Set edit form values when editing
  useEffect(() => {
    if (editingTimeslot) {
      editForm.reset({
        date: editingTimeslot.date,
        startTime: editingTimeslot.startTime.slice(0, 5),
        maxCapacity: editingTimeslot.maxCapacity,
        status: editingTimeslot.status,
      });
    }
  }, [editingTimeslot, editForm]);

  // Don't render if examId is not available
  if (!examId) {
    console.log("TimeslotsSection: examId not available, not rendering");
    return <div>Loading exam ID...</div>;
  }

  return (
    <div className="space-y-6">
      {!examDate && (
        <Alert variant="default" className="border-amber-200 bg-amber-50 dark:border-amber-900/50 dark:bg-amber-950/30">
          <Info className="h-4 w-4" />
          <AlertTitle>Set exam start date first</AlertTitle>
          <AlertDescription>
            Set the exam start date in the Exam Details tab so timeslots default to the correct date. For practicum exams, timeslot dates must match the exam start date.
          </AlertDescription>
        </Alert>
      )}
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Timeslots</h2>
          <p className="text-muted-foreground">
            Manage exam timeslots for student bookings
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isLoading}
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Dialog
            open={showGenerateDialog}
            onOpenChange={setShowGenerateDialog}
          >
            <DialogTrigger asChild>
              <Button variant="outline">
                <Wand2 className="h-4 w-4 mr-2" />
                Generate Timeslots
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Generate Timeslots</DialogTitle>
                <DialogDescription>
                  Automatically generate timeslots for a date range
                </DialogDescription>
              </DialogHeader>
              {examDate ? (
                <p className="text-sm text-muted-foreground mt-1">
                  Exam start date: <span className="font-medium text-foreground">{formatDateForDisplay(examDate)}</span>.
                </p>
              ) : (
                <p className="text-sm text-amber-600 dark:text-amber-500 mt-1">
                  Set the exam start date in the Exam Details tab first.
                </p>
              )}
              <Form {...generateForm}>
                <form
                  onSubmit={generateForm.handleSubmit(handleGenerateTimeslots)}
                  className="space-y-5 mt-5"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={generateForm.control}
                      name="startDate"
                      render={({ field }) => {
                        // Convert string to Date for DatePicker
                        const dateValue = field.value ? new Date(field.value) : undefined;
                        const minDate = examDate ? new Date(examDate) : new Date();
                        minDate.setHours(0, 0, 0, 0);
                        
                        return (
                          <FormItem>
                            <FormLabel>Start Date</FormLabel>
                            <FormControl>
                              <DatePicker
                                date={dateValue}
                                onDateChange={(date) => {
                                  // Convert Date back to YYYY-MM-DD string
                                  if (date) {
                                    field.onChange(formatDateForInput(date));
                                  } else {
                                    field.onChange("");
                                  }
                                }}
                                placeholder="Select start date"
                                minDate={minDate}
                                disableWeekends={true}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                    <FormField
                      control={generateForm.control}
                      name="endDate"
                      render={({ field }) => {
                        const startDate = generateForm.watch("startDate");
                        // Convert string to Date for DatePicker
                        const dateValue = field.value ? new Date(field.value) : undefined;
                        const minEndDate = startDate ? new Date(startDate) : (examDate ? new Date(examDate) : new Date());
                        minEndDate.setHours(0, 0, 0, 0);
                        
                        return (
                          <FormItem>
                            <FormLabel>End Date</FormLabel>
                            <FormControl>
                              <DatePicker
                                date={dateValue}
                                onDateChange={(date) => {
                                  // Convert Date back to YYYY-MM-DD string
                                  if (date) {
                                    field.onChange(formatDateForInput(date));
                                  } else {
                                    field.onChange("");
                                  }
                                }}
                                placeholder="Select end date"
                                minDate={minEndDate}
                                disableWeekends={true}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground -mt-1">
                    Weekends (Saturday & Sunday) are not allowed
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={generateForm.control}
                      name="startTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} className="min-w-0" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={generateForm.control}
                      name="endTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>End Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} className="min-w-0" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4 items-start">
                    <div className="space-y-2">
                      <FormLabel className="text-sm font-medium">Slot Duration (min)</FormLabel>
                      <div className="flex items-center gap-3 flex-nowrap">
                        <Input
                          type="number"
                          value={examDuration || 0}
                          disabled
                          className="h-9 w-20 shrink-0 bg-muted dark:bg-muted"
                        />
                        <span className="text-sm text-muted-foreground shrink-0">
                          {examDuration ? "(from exam details)" : "(set in exam details tab)"}
                        </span>
                      </div>
                      {!examDuration && (
                        <p className="text-xs text-amber-600">
                          Please set the exam duration in the exam details tab first
                        </p>
                      )}
                    </div>
                    <FormField
                      control={generateForm.control}
                      name="breakTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Break Time (min)</FormLabel>
                          <FormControl>
                            <Input
                              type="number"
                              min={0}
                              value={field.value ?? ""}
                              onChange={(e) => {
                                const v = e.target.value;
                                if (v === "") field.onChange(undefined);
                                else {
                                  const n = parseInt(v, 10);
                                  if (!Number.isNaN(n) && n >= 0) field.onChange(n);
                                }
                              }}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={generateForm.control}
                    name="maxCapacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Capacity</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            step={1}
                            {...field}
                            value={field.value === undefined || field.value === null || field.value === "" ? "" : field.value}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === "") {
                                field.onChange("" as unknown as number);
                                return;
                              }
                              const n = parseInt(raw, 10);
                              if (!Number.isNaN(n) && n >= 0) field.onChange(n);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button
                      type="submit"
                      disabled={generateTimeslotsMutation.isPending || !examDuration || (() => { const v = generateForm.watch("maxCapacity"); return v === "" || v === undefined || v === null || Number(v) < 1; })()}
                    >
                      {generateTimeslotsMutation.isPending
                        ? "Generating..."
                        : !examDuration
                        ? "Set Exam Duration First"
                        : "Generate"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>

          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Timeslot
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create New Timeslot</DialogTitle>
                <DialogDescription>
                  Add a new timeslot for this exam
                </DialogDescription>
              </DialogHeader>
              {examDate ? (
                <p className="text-sm text-muted-foreground mt-1">
                  Exam start date:{" "}
                  <span className="font-medium text-foreground">{formatDateForDisplay(examDate)}</span>
                </p>
              ) : (
                <p className="text-sm text-amber-600 dark:text-amber-500 mt-1">
                  Set the exam start date in the Exam Details tab before creating timeslots. Timeslot date will default to tomorrow until then.
                </p>
              )}
              <Form {...createForm}>
                <form
                  onSubmit={createForm.handleSubmit(handleCreateTimeslot)}
                  className="space-y-4 mt-5"
                >
                  <div className="grid grid-cols-[1fr_1fr_1.15fr] gap-4 items-start">
                    <FormField
                      control={createForm.control}
                      name="date"
                      render={({ field }) => {
                        // Convert string to Date for DatePicker
                        const dateValue = field.value ? new Date(field.value) : undefined;
                        const minDate = examDate ? new Date(examDate) : new Date();
                        minDate.setHours(0, 0, 0, 0);
                        
                        return (
                          <FormItem>
                            <FormLabel>Date</FormLabel>
                            <FormControl>
                              <DatePicker
                                date={dateValue}
                                onDateChange={(date) => {
                                  // Convert Date back to YYYY-MM-DD string
                                  if (date) {
                                    field.onChange(formatDateForInput(date));
                                  } else {
                                    field.onChange("");
                                  }
                                }}
                                placeholder="Select date"
                                minDate={minDate}
                                disableWeekends={true}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        );
                      }}
                    />
                    <FormField
                      control={createForm.control}
                      name="startTime"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Start Time</FormLabel>
                          <FormControl>
                            <Input type="time" {...field} className="min-w-0" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="space-y-2 min-w-0">
                      <FormLabel>End Time</FormLabel>
                      <div className="flex items-center gap-3 flex-wrap">
                        <div
                          className="flex h-9 w-full min-w-[5.5rem] max-w-[6.5rem] items-center rounded-md border border-input bg-muted px-3 py-1 text-sm"
                          aria-readonly
                        >
                          {calculateEndTime(createForm.watch("startTime")) || "—"}
                        </div>
                        <span className="text-sm text-muted-foreground shrink-0">
                          (calculated)
                        </span>
                      </div>
                      {!examDuration && (
                        <p className="text-xs text-amber-600">
                          Please set the exam duration in the exam details tab first
                        </p>
                      )}
                    </div>
                  </div>
                  <FormField
                    control={createForm.control}
                    name="maxCapacity"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Max Capacity</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            {...field}
                            value={field.value === undefined || field.value === "" ? "" : field.value}
                            onChange={(e) => {
                              const raw = e.target.value;
                              if (raw === "") {
                                field.onChange("" as unknown as number);
                                return;
                              }
                              const n = parseInt(raw, 10);
                              field.onChange(isNaN(n) ? ("" as unknown as number) : n);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <DialogFooter>
                    <Button
                      type="submit"
                      disabled={
                        createTimeslotMutation.isPending ||
                        !examDuration ||
                        (() => {
                          const v = createForm.watch("maxCapacity");
                          return (
                            v === "" ||
                            v === undefined ||
                            (typeof v === "number" && v < 1)
                          );
                        })()
                      }
                    >
                      {createTimeslotMutation.isPending
                        ? "Creating..."
                        : !examDuration
                        ? "Set Exam Duration First"
                        : "Create"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Timeslots Table */}
      <Card>
        <CardHeader>
          <CardTitle>Exam Timeslots</CardTitle>
          <CardDescription>
            Manage timeslots for student bookings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* Filters Section */}
          <div className="mb-6 space-y-4">
            {/* Filter Grid - All in one line */}
            <div className="flex items-end gap-4">
              {/* Date Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Date
                  <span className="text-xs text-gray-500 ml-1">(specific)</span>
                </label>
                <Input
                  type="date"
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                  className="text-sm"
                />
              </div>

              {/* Max Capacity Filter */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Max Capacity
                  <span className="text-xs text-gray-500 ml-1">(≤)</span>
                </label>
                <Input
                  type="number"
                  value={maxCapacityFilter || ""}
                  onChange={(e) =>
                    setMaxCapacityFilter(
                      e.target.value ? Number(e.target.value) : undefined
                    )
                  }
                  placeholder="No limit"
                  className="text-sm"
                  min="1"
                />
              </div>

              {/* Sort by */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Sort by
                </label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="date">Date</option>
                  <option value="startTime">Start Time</option>
                  <option value="endTime">End Time</option>
                  <option value="maxCapacity">Capacity</option>
                  <option value="status">Status</option>
                  <option value="createdAt">Created At</option>
                </select>
              </div>

              {/* Sort Order */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-gray-700">
                  Order
                </label>
                <select
                  value={sortOrder}
                  onChange={(e) =>
                    setSortOrder(e.target.value as "ASC" | "DESC")
                  }
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="ASC">Ascending</option>
                  <option value="DESC">Descending</option>
                </select>
              </div>

              {/* Clear All Filters Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={resetFilters}
                className="text-xs text-gray-500 hover:text-gray-700"
              >
                Clear All
              </Button>
            </div>

            {/* Active Filters Display */}
            <div className="flex flex-wrap gap-2 pt-2">
              {maxCapacityFilter && maxCapacityFilter > 0 && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800">
                  Max Capacity: {maxCapacityFilter}
                  <button
                    onClick={() => setMaxCapacityFilter(undefined)}
                    className="ml-1 text-purple-600 hover:text-purple-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {dateFilter && dateFilter !== "" && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  Date: {dateFilter}
                  <button
                    onClick={() => setDateFilter("")}
                    className="ml-1 text-yellow-600 hover:text-yellow-800"
                  >
                    ×
                  </button>
                </span>
              )}
              {sortBy !== "startTime" && (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                  Sort: {sortBy} ({sortOrder})
                  <button
                    onClick={() => {
                      setSortBy("startTime");
                      setSortOrder("ASC");
                    }}
                    className="ml-1 text-indigo-600 hover:text-blue-800"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>

            {/* Loading Indicator for Filters */}
            {isLoading && (
              <div className="flex items-center gap-2 text-sm text-blue-600 pt-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                Applying filters...
              </div>
            )}
          </div>

          {error ? (
            <div className="text-center py-8">
              <p className="text-red-500 mb-2">Failed to load timeslots</p>
              <p className="text-sm text-gray-600 mb-4">
                {error?.message ||
                  "API connection error. Please check if the backend server is running."}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={() => refetch && refetch()}
                className="mt-2"
              >
                Retry
              </Button>
            </div>
          ) : isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : timeslots.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {(dateFilter && dateFilter !== "") ||
                (maxCapacityFilter && maxCapacityFilter > 0)
                  ? "No Timeslots Match Your Filters"
                  : "No Timeslots Yet"}
              </h3>
              <p className="text-gray-500 mb-4">
                {(dateFilter && dateFilter !== "") ||
                (maxCapacityFilter && maxCapacityFilter > 0)
                  ? "Try adjusting your filters or create new timeslots that match your criteria."
                  : "Create timeslots to allow students to book this exam."}
              </p>
              <div className="flex gap-2 justify-center">
                <Button onClick={() => resetFilters()}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Reset Filters
                </Button>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Timeslot
                </Button>
              </div>
            </div>
          ) : (
            <div>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date & Time</TableHead>
                    <TableHead>Capacity</TableHead>
                    <TableHead>Bookings</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {timeslots.map((timeslot) => {
                    // Format the date and time for display using consistent formatting
                    const formatDate = (dateString: string) => {
                      const date = new Date(dateString);
                      const months = [
                        "Jan",
                        "Feb",
                        "Mar",
                        "Apr",
                        "May",
                        "Jun",
                        "Jul",
                        "Aug",
                        "Sep",
                        "Oct",
                        "Nov",
                        "Dec",
                      ];
                      const month = months[date.getMonth()];
                      const day = date.getDate();
                      const year = date.getFullYear();
                      return `${day} ${month} ${year}`;
                    };

                    const formatTime = (timeString: string) => {
                      const [hours, minutes] = timeString.split(":");
                      const hour = parseInt(hours);
                      const ampm = hour >= 12 ? "PM" : "AM";
                      const displayHour = hour % 12 || 12;
                      const displayMinutes = minutes.padStart(2, "0");
                      return `${displayHour}:${displayMinutes} ${ampm}`;
                    };

                    const date = formatDate(timeslot.date);
                    const startTime = formatTime(timeslot.startTime);
                    const endTime = formatTime(timeslot.endTime);

                    return (
                      <TableRow key={timeslot.timeslotId}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{date}</div>
                            <div className="text-sm text-gray-500">
                              {startTime} - {endTime}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4 text-gray-400" />
                            {timeslot.maxCapacity}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div
                              className={`text-sm ${
                                timeslot.currentBookings > 0
                                  ? "text-blue-600"
                                  : "text-gray-500"
                              }`}
                            >
                              {timeslot.currentBookings} /{" "}
                              {timeslot.maxCapacity}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                timeslot.status === "available"
                                  ? "bg-green-100 text-green-800"
                                  : timeslot.status === "booked"
                                  ? "bg-blue-100 text-blue-800"
                                  : timeslot.status === "full"
                                  ? "bg-red-100 text-red-800"
                                  : "bg-gray-100 text-gray-800"
                              }`}
                            >
                              {timeslot.status}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => setEditingTimeslot(timeslot)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteTimeslot(timeslot)}
                              disabled={deleteTimeslotMutation.isPending}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>

              {/* Pagination Controls */}
              {pagination && (
                <div className="flex items-center justify-between px-2 py-4">
                  <div className="flex items-center space-x-4">
                    <p className="text-sm text-gray-700">
                      Showing {(currentPage - 1) * pageSize + 1} to{" "}
                      {Math.min(currentPage * pageSize, pagination.totalItems)}{" "}
                      of {pagination.totalItems} results
                    </p>
                    <div className="flex items-center space-x-2">
                      <label className="text-sm text-gray-700">
                        Page size:
                      </label>
                      <select
                        value={pageSize}
                        onChange={(e) => {
                          setPageSize(Number(e.target.value));
                          setCurrentPage(1); // Reset to first page when changing page size
                        }}
                        className="border border-gray-300 rounded px-2 py-1 text-sm"
                      >
                        <option value={10}>10</option>
                        <option value={15}>15</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage - 1)}
                      disabled={!pagination.hasPrevPage}
                    >
                      Previous
                    </Button>
                    <span className="text-sm text-gray-700">
                      Page {currentPage} of {pagination.totalPages}
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setCurrentPage(currentPage + 1)}
                      disabled={!pagination.hasNextPage}
                    >
                      Next
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Edit Timeslot Dialog */}
      <Dialog
        open={!!editingTimeslot}
        onOpenChange={() => setEditingTimeslot(null)}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Timeslot</DialogTitle>
            <DialogDescription>
              Update the details of this timeslot.
            </DialogDescription>
          </DialogHeader>
          <Form {...editForm}>
            <form
              onSubmit={editForm.handleSubmit(handleUpdateTimeslot)}
              className="space-y-4"
            >
              <div className="grid grid-cols-[1fr_1fr_1.15fr] gap-4 items-start">
                <FormField
                  control={editForm.control}
                  name="date"
                  render={({ field }) => {
                    // Convert string to Date for DatePicker
                    const dateValue = field.value ? new Date(field.value) : undefined;
                    const minDate = examDate ? new Date(examDate) : new Date();
                    minDate.setHours(0, 0, 0, 0);
                    
                    return (
                      <FormItem>
                        <FormLabel>Date</FormLabel>
                        <FormControl>
                          <DatePicker
                            date={dateValue}
                            onDateChange={(date) => {
                              // Convert Date back to YYYY-MM-DD string
                              if (date) {
                                field.onChange(formatDateForInput(date));
                              } else {
                                field.onChange("");
                              }
                            }}
                            placeholder="Select date"
                            minDate={minDate}
                            disableWeekends={true}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
                <FormField
                  control={editForm.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} className="min-w-0" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="space-y-2 min-w-0">
                  <FormLabel>End Time</FormLabel>
                  <div className="flex items-center gap-3 flex-wrap">
                    <div
                      className="flex h-9 w-full min-w-[5.5rem] max-w-[6.5rem] items-center rounded-md border border-input bg-muted px-3 py-1 text-sm"
                      aria-readonly
                    >
                      {calculateEndTime(editForm.watch("startTime")) || "—"}
                    </div>
                    <span className="text-sm text-muted-foreground shrink-0">
                      (calculated)
                    </span>
                  </div>
                  {!examDuration && (
                    <p className="text-xs text-amber-600">
                      Please set the exam duration in the exam details tab first
                    </p>
                  )}
                </div>
              </div>
              <FormField
                control={editForm.control}
                name="maxCapacity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Max Capacity</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseInt(e.target.value))
                        }
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooter>
                <Button
                  type="submit"
                  disabled={updateTimeslotMutation.isPending || !examDuration}
                >
                  {updateTimeslotMutation.isPending 
                    ? "Updating..." 
                    : !examDuration
                    ? "Set Exam Duration First"
                    : "Update"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deletingTimeslot}
        onOpenChange={() => setDeletingTimeslot(null)}
      >
        <AlertDialogContent className="sm:max-w-[425px]">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div>
                <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                  Delete Timeslot
                </AlertDialogTitle>
                <AlertDialogDescription className="text-gray-600">
                  Are you sure you want to delete this timeslot? This action
                  cannot be undone and will permanently remove the timeslot from
                  the system.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>

          {deletingTimeslot && (
            <div className="space-y-3 p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-gray-500" />
                <div>
                  <p className="font-medium text-sm">
                    {new Date(deletingTimeslot.date).toLocaleDateString(
                      "en-US",
                      {
                        weekday: "long",
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      }
                    )}
                  </p>
                  <p className="text-sm text-gray-600">
                    {deletingTimeslot.startTime.slice(0, 5)} -{" "}
                    {deletingTimeslot.endTime.slice(0, 5)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Capacity: {deletingTimeslot.currentBookings}/
                    {deletingTimeslot.maxCapacity}
                  </p>
                </div>
              </div>
            </div>
          )}

          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              disabled={deleteTimeslotMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={deleteTimeslotMutation.isPending}
            >
              {deleteTimeslotMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                "Delete Timeslot"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
