"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useCourseById } from "@/hooks/use-courses";
import { useInstructors, useStudents, useCoaches } from "@/hooks/use-users";
import { Course } from "@/types/course";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, ChevronsUpDown, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

const formSchema = z.object({
  courseTitle: z.string().min(1, "Course title is required"),
  courseDescription: z.string().optional(),
  duration: z
    .string()
    .optional()
    .refine((val) => {
      if (!val || val === "") return true; // Allow empty values
      const num = Number(val);
      return !isNaN(num) && num > 0 && Number.isInteger(num);
    }, "Duration must be a positive whole number greater than 0"),
  language: z.string().optional(),
  instructor: z.string().optional(),
  students: z.array(z.string()).optional(),
  coachIds: z.array(z.string()).optional(),
  level: z.string().optional(),
  deliveryMode: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface EditCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onUpdated?: () => void;
  /** When false (instructor view), Students and Instructor fields are hidden and not sent. Default true. */
  isAdmin?: boolean;
}

export function EditCourseModal({
  open,
  onOpenChange,
  course,
  onUpdated,
  isAdmin = true,
}: EditCourseModalProps) {
  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courseTitle: "",
      courseDescription: "",
      duration: "",
      language: "",
      instructor: "",
      students: [],
      coachIds: [],
      level: "",
      deliveryMode: "",
    },
  });

  const [error, setError] = useState<string | null>(null);

  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [removeImage, setRemoveImage] = useState(false);

  // Students dropdown state
  const [studentsOpen, setStudentsOpen] = useState(false);
  
  // Coaches dropdown state
  const [coachesOpen, setCoachesOpen] = useState(false);
  
  // Instructor dropdown state
  const [instructorOpen, setInstructorOpen] = useState(false);

  // Get full course data and update mutation using the course ID
  const {
    course: fullCourseData,
    updateCourse,
    isUpdating,
    loading: courseLoading,
  } = useCourseById(course?.courseId || "");
  
  // Extract organizationId from course data (check both fullCourseData and initial course prop)
  const organizationId = 
    fullCourseData?.organizationId || 
    (fullCourseData as any)?.organization?.organizationId ||
    (course as any)?.organizationId ||
    ((course as any)?.organization?.organizationId);
  
  const { instructors, loading: instructorsLoading } = useInstructors(open, organizationId);
  const { students, loading: studentsLoading } = useStudents(open);
  const { coaches, loading: coachesLoading } = useCoaches(open);

  // Debug: Log students to check if all are received
  useEffect(() => {
    if (open && !studentsLoading && students) {
      console.log("Students received:", students.length, students);
    }
  }, [open, students, studentsLoading]);

  // Clean up image preview URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Reset form and image state when modal closes
  useEffect(() => {
    if (!open) {
      reset(undefined, { keepErrors: false });
      setImageFile(null);
      setImagePreview(null);
      setRemoveImage(false);
      setError(null);
      setStudentsOpen(false);
      setCoachesOpen(false);
      setInstructorOpen(false);
      setUpdateInitiated(false);
    }
  }, [open, reset]);

  // Populate form when full course data is available
  useEffect(() => {
    if (fullCourseData && open) {
      // Extract enrolled student IDs from the full course data
      const enrolledStudentIds =
        fullCourseData.enrolledStudents?.map((student) => student.userId) || [];
      console.log("Full course data:", fullCourseData);
      console.log("Enrolled students:", fullCourseData.enrolledStudents);
      console.log("Enrolled student IDs:", enrolledStudentIds);

      // Extract coach IDs from course data (if available)
      // Note: The API might return coaches in a different structure, adjust as needed
      const coachIds = (fullCourseData as any).coaches?.map((coach: any) => coach.userId || coach.id) || 
                        (fullCourseData as any).coachIds || [];

      reset({
        courseTitle: fullCourseData.title || "",
        courseDescription: fullCourseData.description || "",
        duration: fullCourseData.duration?.toString() || "",
        language: fullCourseData.language || "",
        instructor: fullCourseData.instructor?.userId || "",
        students: enrolledStudentIds, // Use enrolled students
        coachIds: Array.isArray(coachIds) ? coachIds : [],
        level: fullCourseData.level || "",
        deliveryMode: fullCourseData.deliveryMode || "",
      });

      if (fullCourseData.imageUrl) {
        setImagePreview(fullCourseData.imageUrl);
      }
      setRemoveImage(false);
    }
  }, [fullCourseData, open, reset]);

  const MAX_COURSE_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB per API spec

  const onSubmit = async (data: FormData) => {
    if (!fullCourseData?.courseId) {
      setError("Course ID is missing");
      return;
    }

    setError(null);

    if (imageFile && imageFile.size > MAX_COURSE_IMAGE_SIZE) {
      setError(
        `Image is too large. Please upload a file under ${MAX_COURSE_IMAGE_SIZE / (1024 * 1024)} MB.`
      );
      return;
    }

    if (isAdmin && !data.instructor) {
      setError("Instructor is required");
      return;
    }

    const courseData: Record<string, unknown> = {
      title: data.courseTitle.trim(),
      description: data.courseDescription,
      duration: data.duration ? Number(data.duration) : undefined,
      language: data.language,
      coachIds: Array.isArray(data.coachIds) ? data.coachIds : [],
      level: data.level,
      deliveryMode: data.deliveryMode,
      imageFile: imageFile || undefined,
      ...(removeImage && !imageFile && { imageUrl: null }),
    };
    if (isAdmin) {
      courseData.instructorId = data.instructor;
      courseData.students = Array.isArray(data.students) ? data.students : [];
    }

    setUpdateInitiated(true);
    updateCourse(courseData);
  };

  // Track if an update operation was initiated
  const [updateInitiated, setUpdateInitiated] = useState(false);

  // Close modal on successful update
  useEffect(() => {
    if (isUpdating === false && fullCourseData && updateInitiated) {
      // Check if the update was successful (no error state)
      setUpdateInitiated(false);
      onOpenChange(false);
      if (onUpdated) onUpdated();
    }
  }, [isUpdating, fullCourseData, onOpenChange, onUpdated, updateInitiated]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[800px] max-h-[90vh] overflow-y-auto bg-white dark:bg-card rounded-xl shadow-2xl border-0">
        <DialogHeader className="pb-6 border-b border-gray-100 dark:border-border">
          <DialogTitle className="text-2xl font-semibold text-gray-900 dark:text-foreground">
            Edit Course
          </DialogTitle>
          <p className="text-sm text-gray-500 dark:text-muted-foreground mt-1">
            Update course information and settings
          </p>
        </DialogHeader>
        {!fullCourseData && courseLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">Loading course data...</div>
          </div>
        ) : !fullCourseData ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500 dark:text-muted-foreground">Course not found</div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="py-6 space-y-6">
            {/* Course Title & Instructor (Instructor field admin-only) */}
            <div className={isAdmin ? "grid grid-cols-2 gap-6" : ""}>
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700 dark:text-foreground">
                  Course Title
                </Label>
                <Controller
                  name="courseTitle"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter Course Title"
                      {...field}
                      className={`h-10 w-full ${
                        errors.courseTitle ? "border-red-500" : ""
                      }`}
                    />
                  )}
                />
                {errors.courseTitle && (
                  <span className="text-red-500 text-xs">
                    {errors.courseTitle.message}
                  </span>
                )}
              </div>
              {isAdmin && (
                <div>
                  <Label className="mb-3 block text-sm font-medium text-gray-700 dark:text-foreground">
                    Instructor
                  </Label>
                  <Controller
                    name="instructor"
                    control={control}
                    render={({ field }) => (
                      <Popover open={instructorOpen} onOpenChange={setInstructorOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            aria-expanded={instructorOpen}
                            className={`w-full justify-between h-12 border-gray-200 hover:border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors ${
                              errors.instructor ? "border-red-500" : ""
                            }`}
                            disabled={instructorsLoading}
                          >
                            {field.value
                              ? instructors.find(
                                  (instructor) => instructor.userId === field.value
                                )?.fullName || "Select Instructor"
                              : instructorsLoading
                              ? "Loading instructors..."
                              : "Select Instructor"}
                            <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-full p-0 shadow-lg border-gray-200"
                          align="start"
                        >
                          <Command shouldFilter={true}>
                            <CommandInput placeholder="Search instructors..." />
                            <CommandList>
                              <CommandEmpty>No instructors found.</CommandEmpty>
                              <CommandGroup>
                                {instructorsLoading ? (
                                  <div className="text-center text-gray-500 dark:text-muted-foreground py-4">
                                    Loading instructors...
                                  </div>
                                ) : instructors.length === 0 ? (
                                  <div className="text-center text-gray-500 dark:text-muted-foreground py-4">
                                    No instructors available
                                  </div>
                                ) : (
                                  instructors
                                    .filter((instructor) => instructor.userId)
                                    .map((instructor) => (
                                      <CommandItem
                                        key={instructor.userId}
                                        value={`${instructor.fullName || ""} ${instructor.userId}`.trim()}
                                        onSelect={() => {
                                          field.onChange(instructor.userId);
                                          setInstructorOpen(false);
                                        }}
                                        className="flex items-center gap-2 cursor-pointer"
                                      >
                                        <div className="flex items-center gap-2 flex-1">
                                          <div className="flex items-center justify-center w-4 h-4">
                                            {field.value === instructor.userId ? (
                                              <Check className="h-4 w-4 text-blue-600" />
                                            ) : (
                                              <div className="w-4 h-4 border-2 border-gray-300 rounded" />
                                            )}
                                          </div>
                                          <span>{instructor.fullName}</span>
                                        </div>
                                      </CommandItem>
                                    ))
                                )}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    )}
                  />
                  {errors.instructor && (
                    <span className="text-red-500 text-xs">
                      {errors.instructor.message}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Students (admin-only) */}
            {isAdmin && (
            <div>
              <Label className="mb-3 block text-sm font-medium text-gray-700">
                Students
              </Label>
              <Controller
                name="students"
                control={control}
                render={({ field }) => (
                  <div className="space-y-3">
                    {/* Selected Students Display */}
                    {field.value &&
                      Array.isArray(field.value) &&
                      field.value.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {field.value.map((studentId) => {
                            const student = students.find(
                              (s) => s.userId === studentId
                            );
                            return student ? (
                              <Badge
                                key={studentId}
                                variant="secondary"
                                className="flex items-center gap-1 px-2 py-1"
                              >
                                {student.fullName}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newValue =
                                      field.value?.filter(
                                        (id) => id !== studentId
                                      ) || [];
                                    field.onChange(newValue);
                                  }}
                                  className="ml-1 hover:bg-gray-200 dark:hover:bg-muted rounded-full p-0.5"
                                >
                                  <X className="h-3 w-3 hover:text-black" />
                                </button>
                              </Badge>
                            ) : null;
                          })}
                        </div>
                      )}

                    {/* Students Dropdown */}
                    <Popover open={studentsOpen} onOpenChange={setStudentsOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={studentsOpen}
                          className="w-full justify-between h-12 border-gray-200 hover:border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        >
                          {field.value &&
                          Array.isArray(field.value) &&
                          field.value.length > 0
                            ? `${field.value.length} student${
                                field.value.length === 1 ? "" : "s"
                              } selected`
                            : "Select students..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-full p-0 shadow-lg border-gray-200"
                        align="start"
                      >
                        <Command shouldFilter={true}>
                          <CommandInput placeholder="Search students..." />
                          <CommandList>
                            <CommandEmpty>No students found.</CommandEmpty>
                            <CommandGroup>
                              {studentsLoading ? (
                                <div className="text-center text-gray-500 dark:text-muted-foreground py-4">
                                  Loading students...
                                </div>
                              ) : students.length === 0 ? (
                                <div className="text-center text-gray-500 dark:text-muted-foreground py-4">
                                  No students available
                                </div>
                              ) : (
                                students
                                  .filter((student) => student.userId) // Filter out any students without userId
                                  .map((student) => (
                                  <CommandItem
                                    key={student.userId}
                                    value={`${student.fullName || ""} ${student.userId}`.trim()}
                                    onSelect={() => {
                                      const currentValue = Array.isArray(
                                        field.value
                                      )
                                        ? field.value
                                        : [];
                                      const isSelected = currentValue.includes(
                                        student.userId
                                      );

                                      if (isSelected) {
                                        field.onChange(
                                          currentValue.filter(
                                            (id) => id !== student.userId
                                          )
                                        );
                                      } else {
                                        field.onChange([
                                          ...currentValue,
                                          student.userId,
                                        ]);
                                      }
                                    }}
                                    className="flex items-center gap-2 cursor-pointer"
                                  >
                                    <div className="flex items-center gap-2 flex-1">
                                      <div className="flex items-center justify-center w-4 h-4">
                                        {Array.isArray(field.value) &&
                                        field.value.includes(student.userId) ? (
                                          <Check className="h-4 w-4 text-blue-600" />
                                        ) : (
                                          <div className="w-4 h-4 border-2 border-gray-300 rounded" />
                                        )}
                                      </div>
                                      <span>{student.fullName}</span>
                                    </div>
                                  </CommandItem>
                                ))
                              )}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
              />
              {errors.students && (
                <span className="text-red-500 text-xs">
                  {errors.students.message}
                </span>
              )}
            </div>
            )}

            {/* Coaches */}
            <div>
              <Label className="mb-3 block text-sm font-medium text-gray-700">
                Coaches
              </Label>
              <Controller
                name="coachIds"
                control={control}
                render={({ field }) => (
                  <div className="space-y-3">
                    {/* Selected Coaches Display */}
                    {field.value &&
                      Array.isArray(field.value) &&
                      field.value.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {field.value.map((coachId) => {
                            const coach = coaches.find(
                              (c) => c.userId === coachId
                            );
                            return coach ? (
                              <Badge
                                key={coachId}
                                variant="secondary"
                                className="flex items-center gap-1 px-2 py-1"
                              >
                                {coach.fullName}
                                <button
                                  type="button"
                                  onClick={() => {
                                    const newValue =
                                      field.value?.filter(
                                        (id) => id !== coachId
                                      ) || [];
                                    field.onChange(newValue);
                                  }}
                                  className="ml-1 hover:bg-gray-200 dark:hover:bg-muted rounded-full p-0.5"
                                >
                                  <X className="h-3 w-3 hover:text-black" />
                                </button>
                              </Badge>
                            ) : null;
                          })}
                        </div>
                      )}

                    {/* Coaches Dropdown */}
                    <Popover open={coachesOpen} onOpenChange={setCoachesOpen}>
                      <PopoverTrigger asChild>
                        <Button
                          variant="outline"
                          role="combobox"
                          aria-expanded={coachesOpen}
                          className="w-full justify-between h-12 border-gray-200 hover:border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                        >
                          {field.value &&
                          Array.isArray(field.value) &&
                          field.value.length > 0
                            ? `${field.value.length} coach${
                                field.value.length === 1 ? "" : "es"
                              } selected`
                            : "Select coaches..."}
                          <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-full p-0 shadow-lg border-gray-200"
                        align="start"
                      >
                        <Command shouldFilter={true}>
                          <CommandInput placeholder="Search coaches..." />
                          <CommandList>
                            <CommandEmpty>No coaches found.</CommandEmpty>
                            <CommandGroup>
                              {coachesLoading ? (
                                <div className="text-center text-gray-500 dark:text-muted-foreground py-4">
                                  Loading coaches...
                                </div>
                              ) : coaches.length === 0 ? (
                                <div className="text-center text-gray-500 dark:text-muted-foreground py-4">
                                  No coaches available
                                </div>
                              ) : (
                                coaches
                                  .filter((coach) => coach.userId) // Filter out any coaches without userId
                                  .map((coach) => (
                                  <CommandItem
                                    key={coach.userId}
                                    value={`${coach.fullName || ""} ${coach.userId}`.trim()}
                                    onSelect={() => {
                                      const currentValue = Array.isArray(
                                        field.value
                                      )
                                        ? field.value
                                        : [];
                                      const isSelected = currentValue.includes(
                                        coach.userId
                                      );

                                      if (isSelected) {
                                        field.onChange(
                                          currentValue.filter(
                                            (id) => id !== coach.userId
                                          )
                                        );
                                      } else {
                                        field.onChange([
                                          ...currentValue,
                                          coach.userId,
                                        ]);
                                      }
                                    }}
                                    className="flex items-center gap-2 cursor-pointer"
                                  >
                                    <div className="flex items-center gap-2 flex-1">
                                      <div className="flex items-center justify-center w-4 h-4">
                                        {Array.isArray(field.value) &&
                                        field.value.includes(coach.userId) ? (
                                          <Check className="h-4 w-4 text-blue-600" />
                                        ) : (
                                          <div className="w-4 h-4 border-2 border-gray-300 rounded" />
                                        )}
                                      </div>
                                      <span>{coach.fullName}</span>
                                    </div>
                                  </CommandItem>
                                ))
                              )}
                            </CommandGroup>
                          </CommandList>
                        </Command>
                      </PopoverContent>
                    </Popover>
                  </div>
                )}
              />
              {errors.coachIds && (
                <span className="text-red-500 text-xs">
                  {errors.coachIds.message}
                </span>
              )}
            </div>

            {/* Description */}
            <div>
              <Label className="mb-3 block text-sm font-medium text-gray-700">
                Description
              </Label>
              <Controller
                name="courseDescription"
                control={control}
                render={({ field }) => (
                  <Input
                    placeholder="Enter Course Description"
                    {...field}
                    className="h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg"
                  />
                )}
              />
            </div>

            {/* Duration & Language */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700 dark:text-foreground">
                  Duration (minutes)
                </Label>
                <Controller
                  name="duration"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      placeholder="Enter Duration"
                      min="1"
                      step="1"
                      {...field}
                      onChange={(e) => {
                        const value = e.target.value;
                        // Allow empty string or positive whole numbers only (digits only)
                        if (value === "" || /^[1-9][0-9]*$/.test(value)) {
                          field.onChange(value);
                        }
                      }}
                      onKeyDown={(e) => {
                        // Prevent minus key, decimal point, and other invalid characters
                        if (
                          e.key === "-" ||
                          e.key === "+" ||
                          e.key === "e" ||
                          e.key === "E" ||
                          e.key === "."
                        ) {
                          e.preventDefault();
                        }
                      }}
                      className={`h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg ${
                        errors.duration ? "border-red-500" : ""
                      }`}
                    />
                  )}
                />
                {errors.duration && (
                  <span className="text-red-500 text-xs">
                    {errors.duration.message}
                  </span>
                )}
              </div>
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700 dark:text-foreground">
                  Language
                </Label>
                <Controller
                  name="language"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter Language"
                      {...field}
                      className="h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg"
                    />
                  )}
                />
              </div>
            </div>

            {/* Level & Delivery Mode */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700 dark:text-foreground">
                  Level
                </Label>
                <Controller
                  name="level"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg">
                        <SelectValue placeholder="Select Level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Beginner">Beginner</SelectItem>
                        <SelectItem value="Intermediate">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="Advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700 dark:text-foreground">
                  Delivery Mode
                </Label>
                <Controller
                  name="deliveryMode"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg">
                        <SelectValue placeholder="Select Delivery Mode" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Online">Online</SelectItem>
                        <SelectItem value="In-Person">In-Person</SelectItem>
                        <SelectItem value="Hybrid">Hybrid</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
              </div>
            </div>

            {/* Course Image */}
            <div>
              <Label className="mb-3 block text-sm font-medium text-gray-700">
                Course Image
              </Label>
              <div className="flex flex-col items-start gap-4">
                <div className="flex items-center gap-4">
                  <label
                    htmlFor="course-image-upload-edit"
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                  >
                    Choose File
                      <input
                      id="course-image-upload-edit"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        const MAX_MB = 5;
                        const maxBytes = MAX_MB * 1024 * 1024;
                        if (file && file.size > maxBytes) {
                          setError(`Image must be 5 MB or smaller. Selected file is ${(file.size / (1024 * 1024)).toFixed(1)} MB.`);
                          setImageFile(null);
                          setImagePreview(fullCourseData?.imageUrl || null);
                          e.target.value = "";
                          return;
                        }
                        setError(null);
                        setImageFile(file);
                        setRemoveImage(false);
                        if (file) {
                          setImagePreview(URL.createObjectURL(file));
                        } else {
                          setImagePreview(fullCourseData?.imageUrl || null);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  <span className="text-sm text-gray-600 font-medium">
                    {imageFile ? imageFile.name : "No file chosen"}
                  </span>
                </div>
                <div className="w-full relative inline-block" style={{ width: 200, margin: "0 auto", display: "block" }}>
                  {imagePreview ? (
                    <>
                      <img
                        src={imagePreview}
                        alt="Course Preview"
                        className="border-2 border-gray-200 rounded-lg object-cover w-full shadow-sm"
                        style={{ width: 200, height: 112.5 }}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setImageFile(null);
                          setImagePreview(null);
                          setRemoveImage(true);
                          const input = document.getElementById("course-image-upload-edit") as HTMLInputElement;
                          if (input) input.value = "";
                        }}
                        className="absolute top-1.5 right-1.5 p-1 rounded-full bg-black/60 hover:bg-black/80 text-white transition-colors"
                        aria-label="Remove image"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </>
                  ) : (
                    <div
                      className="border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 bg-gray-50 hover:border-gray-400 transition-colors"
                      style={{ width: 200, height: 112.5 }}
                    >
                      <div className="text-center">
                        <div className="text-2xl mb-2">📷</div>
                        <div className="text-sm font-medium">No Image</div>
                      </div>
                    </div>
                  )}
                </div>
                <span className="text-xs text-gray-500 mt-2 block">
                  For best results, use an image with a 16:9 aspect ratio. Max supported size: 5 MB.
                </span>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end gap-4 pt-6 border-t border-gray-100">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isUpdating}
                className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isUpdating}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm hover:shadow-md transition-all duration-200"
              >
                {isUpdating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Updating...
                  </>
                ) : (
                  "Update Course"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
