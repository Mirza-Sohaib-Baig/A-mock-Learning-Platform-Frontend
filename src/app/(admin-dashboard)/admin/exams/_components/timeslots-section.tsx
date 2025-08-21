"use client";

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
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
} from "@/services/exam-timeslots-api";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Calendar,
  Clock,
  Edit,
  Plus,
  RotateCcw,
  Trash2,
  Users,
  Wand2,
} from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import * as z from "zod";

interface TimeslotsSectionProps {
  examId?: string;
}

// Form schemas
const createTimeslotSchema = z.object({
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  maxCapacity: z
    .number()
    .min(1, "Capacity must be at least 1")
    .max(200, "Capacity cannot exceed 200"),
  status: z.string().optional(),
});

const generateTimeslotsSchema = z.object({
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  slotDuration: z
    .number()
    .min(15, "Duration must be at least 15 minutes")
    .max(480, "Duration cannot exceed 8 hours"),
  breakTime: z
    .number()
    .min(0, "Break time cannot be negative")
    .max(120, "Break time cannot exceed 2 hours"),
  maxCapacity: z
    .number()
    .min(1, "Capacity must be at least 1")
    .max(200, "Capacity cannot exceed 200"),
  daysOfWeek: z.array(z.number()).min(1, "Select at least one day"),
});

type CreateTimeslotForm = z.infer<typeof createTimeslotSchema>;
type GenerateTimeslotsForm = z.infer<typeof generateTimeslotsSchema>;

export function TimeslotsSection({ examId }: TimeslotsSectionProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showGenerateDialog, setShowGenerateDialog] = useState(false);
  const [editingTimeslot, setEditingTimeslot] = useState<ExamTimeslot | null>(
    null
  );

  // Hooks
  const {
    data: timeslots = [],
    isLoading,
    error,
    refetch,
  } = useExamTimeslots(examId);
  const createTimeslotMutation = useCreateTimeslot();
  const generateTimeslotsMutation = useGenerateTimeslots();
  const updateTimeslotMutation = useUpdateTimeslot();
  const deleteTimeslotMutation = useDeleteTimeslot();

  // Forms
  const createForm = useForm<CreateTimeslotForm>({
    resolver: zodResolver(createTimeslotSchema),
    defaultValues: {
      startTime: "",
      endTime: "",
      maxCapacity: 30,
      status: "available",
    },
  });

  const generateForm = useForm<GenerateTimeslotsForm>({
    resolver: zodResolver(generateTimeslotsSchema),
    defaultValues: {
      startDate: "",
      endDate: "",
      startTime: "",
      endTime: "",
      slotDuration: 60,
      breakTime: 15,
      maxCapacity: 30,
      daysOfWeek: [1, 2, 3, 4, 5], // Monday to Friday
    },
  });

  const editForm = useForm<CreateTimeslotForm>({
    resolver: zodResolver(createTimeslotSchema),
    defaultValues: {
      startTime: "",
      endTime: "",
      maxCapacity: 30,
      status: "available",
    },
  });

  // Handlers
  const handleCreateTimeslot = (data: CreateTimeslotForm) => {
    if (!examId) {
      toast.error("Exam ID is required");
      return;
    }

    const timeslot: CreateTimeslotRequest = {
      startTime: new Date(`${data.startTime}`).toISOString(),
      endTime: new Date(`${data.endTime}`).toISOString(),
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

    const request: GenerateTimeslotsRequest = {
      startDate: data.startDate,
      endDate: data.endDate,
      startTime: data.startTime,
      endTime: data.endTime,
      slotDuration: data.slotDuration,
      breakTime: data.breakTime,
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

  const handleEditTimeslot = (timeslot: ExamTimeslot) => {
    setEditingTimeslot(timeslot);
    editForm.reset({
      startTime: new Date(timeslot.startTime).toISOString().slice(0, 16),
      endTime: new Date(timeslot.endTime).toISOString().slice(0, 16),
      maxCapacity: timeslot.maxCapacity,
      status: timeslot.status,
    });
  };

  const handleUpdateTimeslot = (data: CreateTimeslotForm) => {
    if (!editingTimeslot || !examId) return;

    const updates = {
      startTime: new Date(data.startTime).toISOString(),
      endTime: new Date(data.endTime).toISOString(),
      maxCapacity: data.maxCapacity,
      status: data.status,
    };

    updateTimeslotMutation.mutate(
      {
        timeslotId: editingTimeslot.timeslotId,
        updates,
        examId,
      },
      {
        onSuccess: () => {
          setEditingTimeslot(null);
          editForm.reset();
        },
      }
    );
  };

  const handleDeleteTimeslot = (timeslot: ExamTimeslot) => {
    if (!examId) return;

    if (timeslot.currentBookings > 0) {
      toast.error("Cannot delete timeslot with existing bookings");
      return;
    }

    if (window.confirm(`Are you sure you want to delete this timeslot?`)) {
      deleteTimeslotMutation.mutate({
        timeslotId: timeslot.timeslotId,
        examId,
      });
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  if (!examId) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Create Exam First
            </h3>
            <p className="text-gray-500">
              Please complete the exam details before adding timeslots.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center py-12">
          <div className="text-center">
            <div className="text-red-500 mb-4">
              <RotateCcw className="h-12 w-12 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Failed to Load Timeslots
            </h3>
            <p className="text-gray-500 mb-4">
              {error.message || "An error occurred while loading timeslots."}
            </p>
            <Button onClick={() => refetch()}>Try Again</Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Time Slots Management
              </CardTitle>
              <CardDescription>
                Create and manage available time slots for students to book this
                exam.
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Dialog
                open={showGenerateDialog}
                onOpenChange={setShowGenerateDialog}
              >
                <DialogTrigger asChild>
                  <Button variant="outline" size="sm">
                    <Wand2 className="h-4 w-4 mr-2" />
                    Generate
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Generate Timeslots</DialogTitle>
                    <DialogDescription>
                      Automatically generate timeslots for a date range.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...generateForm}>
                    <form
                      onSubmit={generateForm.handleSubmit(
                        handleGenerateTimeslots
                      )}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={generateForm.control}
                          name="startDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Start Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={generateForm.control}
                          name="endDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>End Date</FormLabel>
                              <FormControl>
                                <Input type="date" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={generateForm.control}
                          name="startTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Start Time</FormLabel>
                              <FormControl>
                                <Input type="time" {...field} />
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
                                <Input type="time" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <FormField
                          control={generateForm.control}
                          name="slotDuration"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Duration (minutes)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={generateForm.control}
                          name="breakTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Break (minutes)</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={generateForm.control}
                          name="maxCapacity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Max Capacity</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <FormField
                        control={generateForm.control}
                        name="daysOfWeek"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Days of Week</FormLabel>
                            <div className="flex gap-2 flex-wrap">
                              {[
                                { label: "Sun", value: 0 },
                                { label: "Mon", value: 1 },
                                { label: "Tue", value: 2 },
                                { label: "Wed", value: 3 },
                                { label: "Thu", value: 4 },
                                { label: "Fri", value: 5 },
                                { label: "Sat", value: 6 },
                              ].map((day) => (
                                <Button
                                  key={day.value}
                                  type="button"
                                  variant={
                                    field.value.includes(day.value)
                                      ? "default"
                                      : "outline"
                                  }
                                  size="sm"
                                  onClick={() => {
                                    const newValue = field.value.includes(
                                      day.value
                                    )
                                      ? field.value.filter(
                                          (d) => d !== day.value
                                        )
                                      : [...field.value, day.value];
                                    field.onChange(newValue);
                                  }}
                                >
                                  {day.label}
                                </Button>
                              ))}
                            </div>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowGenerateDialog(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={generateTimeslotsMutation.isPending}
                        >
                          {generateTimeslotsMutation.isPending
                            ? "Generating..."
                            : "Generate"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>

              <Dialog
                open={showCreateDialog}
                onOpenChange={setShowCreateDialog}
              >
                <DialogTrigger asChild>
                  <Button size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Timeslot
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create New Timeslot</DialogTitle>
                    <DialogDescription>
                      Add a new time slot for students to book this exam.
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...createForm}>
                    <form
                      onSubmit={createForm.handleSubmit(handleCreateTimeslot)}
                      className="space-y-4"
                    >
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="startTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Start Time</FormLabel>
                              <FormControl>
                                <Input type="datetime-local" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="endTime"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>End Time</FormLabel>
                              <FormControl>
                                <Input type="datetime-local" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={createForm.control}
                          name="maxCapacity"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Max Capacity</FormLabel>
                              <FormControl>
                                <Input
                                  type="number"
                                  {...field}
                                  onChange={(e) =>
                                    field.onChange(
                                      parseInt(e.target.value) || 0
                                    )
                                  }
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={createForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Status</FormLabel>
                              <Select
                                onValueChange={field.onChange}
                                defaultValue={field.value}
                              >
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select status" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="available">
                                    Available
                                  </SelectItem>
                                  <SelectItem value="unavailable">
                                    Unavailable
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <DialogFooter>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setShowCreateDialog(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={createTimeslotMutation.isPending}
                        >
                          {createTimeslotMutation.isPending
                            ? "Creating..."
                            : "Create"}
                        </Button>
                      </DialogFooter>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : timeslots.length === 0 ? (
            <div className="text-center py-12">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No Timeslots Yet
              </h3>
              <p className="text-gray-500 mb-4">
                Create timeslots to allow students to book this exam.
              </p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Add First Timeslot
              </Button>
            </div>
          ) : (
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
                  const startDateTime = formatDateTime(timeslot.startTime);
                  const endDateTime = formatDateTime(timeslot.endTime);

                  return (
                    <TableRow key={timeslot.timeslotId}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {startDateTime.date}
                          </div>
                          <div className="text-sm text-gray-500">
                            {startDateTime.time} - {endDateTime.time}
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
                            {timeslot.currentBookings} / {timeslot.maxCapacity}
                          </div>
                          {timeslot.availableSpots === 0 && (
                            <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                              Full
                            </span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            timeslot.status === "available"
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {timeslot.status}
                        </span>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEditTimeslot(timeslot)}
                            disabled={timeslot.currentBookings > 0}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteTimeslot(timeslot)}
                            disabled={timeslot.currentBookings > 0}
                            className="text-red-600 hover:text-red-700"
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
          )}
        </CardContent>
      </Card>

      {/* Edit Timeslot Dialog */}
      <Dialog
        open={!!editingTimeslot}
        onOpenChange={() => setEditingTimeslot(null)}
      >
        <DialogContent>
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
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={editForm.control}
                  name="startTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="endTime"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl>
                        <Input type="datetime-local" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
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
                            field.onChange(parseInt(e.target.value) || 0)
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={editForm.control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select status" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="unavailable">
                            Unavailable
                          </SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingTimeslot(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateTimeslotMutation.isPending}
                >
                  {updateTimeslotMutation.isPending ? "Updating..." : "Update"}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
