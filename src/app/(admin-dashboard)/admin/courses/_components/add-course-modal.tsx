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
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useCreateCourse } from "@/hooks/use-courses";
import { useInstructors, useStudents } from "@/hooks/use-users";
import { zodResolver } from "@hookform/resolvers/zod";
import { Bot, Check, ChevronsUpDown, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { ScheduledCourseModal } from "./scheduled-course-modal";

const formSchema = z.object({
  courseTitle: z.string().min(1, "Course title is required"),
  courseDescription: z.string().min(1, "Course description is required"),
  duration: z.string().optional(),
  language: z.string().optional(),
  instructor: z.string().min(1, "Instructor is required"),
  students: z.array(z.string()).optional(),
  level: z.string().optional(),
  bucketUrl: z.string().optional(),
  githubUrl: z.string().optional(),
  deliveryMode: z.string().optional(),
  courseType: z.enum(["self-paced", "instructor-led"]).optional(),
});

type FormData = z.infer<typeof formSchema>;

interface AddCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

export function AddCourseModal({
  open,
  onOpenChange,
  onCreated,
}: AddCourseModalProps) {
  const router = useRouter();

  const {
    control,
    handleSubmit,
    reset,
    watch,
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
      level: "",
      bucketUrl: "",
      githubUrl: "",
      deliveryMode: "",
      courseType: "self-paced",
    },
  });

  const [error, setError] = useState<string | null>(null);

  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Students dropdown state
  const [studentsOpen, setStudentsOpen] = useState(false);

  // Scheduled course modal state
  const [scheduledCourseModalOpen, setScheduledCourseModalOpen] =
    useState(false);
  const hasOpenedScheduledModal = useRef(false);

  const createCourseMutation = useCreateCourse();
  const { instructors, loading: instructorsLoading } = useInstructors(open);
  const { students, loading: studentsLoading } = useStudents(open);

  // Watch form values to determine if AI Help should be enabled
  const watchedValues = watch();
  const isAIHelpEnabled =
    watchedValues.courseTitle?.trim() &&
    watchedValues.courseDescription?.trim() &&
    watchedValues.instructor?.trim();

  // Watch for course type changes to open scheduled course modal
  useEffect(() => {
    console.log(
      "useEffect triggered - courseType:",
      watchedValues.courseType,
      "hasOpened:",
      hasOpenedScheduledModal.current,
      "modalOpen:",
      scheduledCourseModalOpen
    );
    if (
      watchedValues.courseType === "instructor-led" &&
      !hasOpenedScheduledModal.current
    ) {
      console.log("✅ Opening scheduled course modal");
      setScheduledCourseModalOpen(true);
      hasOpenedScheduledModal.current = true;
    } else if (watchedValues.courseType === "self-paced") {
      console.log("Reset hasOpenedScheduledModal");
      hasOpenedScheduledModal.current = false;
    }
  }, [watchedValues.courseType, scheduledCourseModalOpen]);

  // Create helpful tooltip message
  const getTooltipMessage = () => {
    if (isAIHelpEnabled) {
      return "Create course and get AI help to generate content";
    }

    const missing = [];
    if (!watchedValues.courseTitle?.trim()) missing.push("Course Title");
    if (!watchedValues.courseDescription?.trim()) missing.push("Description");
    if (!watchedValues.instructor?.trim()) missing.push("Instructor");

    return `Please fill in: ${missing.join(", ")}`;
  };

  // Handle AI Help button click
  const handleAIHelp = async () => {
    // Get current form values
    const currentValues = watch();

    // Validate required fields
    if (!currentValues.courseTitle?.trim()) {
      toast.error("Please enter a course title before using AI Help");
      return;
    }

    if (!currentValues.courseDescription?.trim()) {
      toast.error("Please enter a course description before using AI Help");
      return;
    }

    if (!currentValues.instructor?.trim()) {
      toast.error("Please select an instructor before using AI Help");
      return;
    }

    try {
      // First create the course to get a real course ID
      const MAX_COURSE_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB per API spec
      if (imageFile && imageFile.size > MAX_COURSE_IMAGE_SIZE) {
        toast.error(`Image is too large. Max size is ${MAX_COURSE_IMAGE_SIZE / (1024 * 1024)} MB.`);
        return;
      }

      const courseData = {
        title: currentValues.courseTitle.trim(),
        description: currentValues.courseDescription,
        duration: currentValues.duration
          ? Number(currentValues.duration)
          : undefined,
        language: currentValues.language,
        instructorId: currentValues.instructor,
        level: currentValues.level,
        bucketUrl: currentValues.bucketUrl,
        githubRepoUrl: currentValues.githubUrl,
        deliveryMode: currentValues.deliveryMode,
        imageFile: imageFile || undefined,
      };

      // Create the course (with optional image via multipart)
      const response = await createCourseMutation.mutateAsync(courseData);

      if (response?.data?.courseId) {
        // Navigate to AI course generation page with the real course ID
        const params = new URLSearchParams({
          courseId: response.data.courseId,
          title: currentValues.courseTitle,
          description: currentValues.courseDescription,
        });

        router.push(`/admin/courses/content-generator?${params.toString()}`);
        onOpenChange(false); // Close the modal

        // Call the onCreated callback to refresh the courses list
        if (onCreated) onCreated();
      } else {
        toast.error("Failed to create course. Please try again.");
      }
    } catch (error: any) {
      console.error("Error creating course for AI Help:", error);
      console.error("Error response:", error.response?.data);
      toast.error(
        `Failed to create course: ${
          error.response?.data?.message || error.message || "Please try again."
        }`
      );
    }
  };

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
      setError(null);
      setStudentsOpen(false);
    }
  }, [open, reset]);

  const MAX_COURSE_IMAGE_SIZE = 5 * 1024 * 1024; // 5 MB per API spec

  const onSubmit = async (data: FormData) => {
    setError(null);

    if (imageFile && imageFile.size > MAX_COURSE_IMAGE_SIZE) {
      setError(
        `Image is too large. Please upload a file under ${MAX_COURSE_IMAGE_SIZE / (1024 * 1024)} MB.`
      );
      return;
    }

    const courseData = {
      title: data.courseTitle.trim(),
      description: data.courseDescription,
      duration: data.duration ? Number(data.duration) : undefined,
      language: data.language,
      instructorId: data.instructor,
      students: data.students || [],
      level: data.level,
      bucketUrl: data.bucketUrl,
      githubRepoUrl: data.githubUrl,
      deliveryMode: data.deliveryMode,
      imageFile: imageFile || undefined,
    };

    createCourseMutation.mutate(courseData);
  };

  // Close modal on successful creation
  useEffect(() => {
    if (createCourseMutation.isSuccess) {
      onOpenChange(false);
      if (onCreated) onCreated();
    }
  }, [createCourseMutation.isSuccess, onOpenChange, onCreated]);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-[800px] max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-2xl border-0">
          <DialogHeader className="pb-6 border-b border-gray-100">
            <DialogTitle className="text-2xl font-semibold text-gray-900">
              Add New Course
            </DialogTitle>
            <p className="text-sm text-gray-500 mt-1">
              Create a new course with all necessary information
            </p>
          </DialogHeader>

          <form onSubmit={handleSubmit(onSubmit)} className="py-6 space-y-6">
            {/* Course Title & Instructor */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700">
                  Course Title <span className="text-red-500">*</span>
                </Label>
                <Controller
                  name="courseTitle"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter Course Title"
                      {...field}
                      className={`h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg ${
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
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700">
                  Instructor
                </Label>
                <Controller
                  name="instructor"
                  control={control}
                  render={({ field }) => (
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={instructorsLoading}
                    >
                      <SelectTrigger
                        className={`h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg ${
                          errors.instructor ? "border-red-500" : ""
                        }`}
                      >
                        <SelectValue
                          placeholder={
                            instructorsLoading
                              ? "Loading instructors..."
                              : "Select Instructor"
                          }
                        />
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
                        {instructors?.length === 0 && !instructorsLoading && (
                          <SelectItem value="no-instructors" disabled>
                            No instructors found
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.instructor && (
                  <span className="text-red-500 text-xs">
                    {errors.instructor.message}
                  </span>
                )}
              </div>
            </div>

            {/* Students */}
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
                                  className="ml-1 hover:bg-gray-200 rounded-full p-0.5"
                                >
                                  <X className="h-3 w-3" />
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
                        <Command>
                          <CommandInput placeholder="Search students..." />
                          <CommandList>
                            <CommandEmpty>No students found.</CommandEmpty>
                            <CommandGroup>
                              {studentsLoading ? (
                                <div className="text-center text-gray-500 py-4">
                                  Loading students...
                                </div>
                              ) : students.length === 0 ? (
                                <div className="text-center text-gray-500 py-4">
                                  No students available
                                </div>
                              ) : (
                                students.map((student) => (
                                  <CommandItem
                                    key={student.userId}
                                    value={student.userId}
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
                <Label className="mb-3 block text-sm font-medium text-gray-700">
                  Duration (hours)
                </Label>
                <Controller
                  name="duration"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      placeholder="Enter Duration"
                      {...field}
                      className="h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg"
                    />
                  )}
                />
              </div>
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700">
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
                <Label className="mb-3 block text-sm font-medium text-gray-700">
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
                <Label className="mb-3 block text-sm font-medium text-gray-700">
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

            {/* Course Type Selection */}
            <div>
              <Label className="mb-3 block text-sm font-medium text-gray-700">
                Course Type
              </Label>
              <Controller
                name="courseType"
                control={control}
                render={({ field }) => (
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant={
                        field.value === "self-paced" ? "default" : "outline"
                      }
                      onClick={() => field.onChange("self-paced")}
                      className="flex-1 h-12"
                    >
                      Self-paced
                    </Button>
                    <Button
                      type="button"
                      variant={
                        field.value === "instructor-led" ? "default" : "outline"
                      }
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        alert("Instructor-led clicked!");
                        console.log(
                          "🔵 Instructor-led button clicked, current value:",
                          field.value
                        );
                        field.onChange("instructor-led");
                        console.log(
                          "🔵 After onChange, new value should be: instructor-led"
                        );
                      }}
                      className="flex-1 h-12"
                    >
                      Instructor-led
                    </Button>
                  </div>
                )}
              />
            </div>

            {/* URLs */}
            <div className="grid grid-cols-2 gap-6">
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700">
                  Bucket URL
                </Label>
                <Controller
                  name="bucketUrl"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter Bucket URL"
                      {...field}
                      className="h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg"
                    />
                  )}
                />
              </div>
              <div>
                <Label className="mb-3 block text-sm font-medium text-gray-700">
                  GitHub URL
                </Label>
                <Controller
                  name="githubUrl"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter GitHub URL"
                      {...field}
                      className="h-12 w-full border-gray-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors rounded-lg"
                    />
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
                    htmlFor="course-image-upload-add"
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg cursor-pointer hover:bg-blue-700 transition-all duration-200 font-medium shadow-sm hover:shadow-md"
                  >
                    Choose File
                      <input
                      id="course-image-upload-add"
                      type="file"
                      accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        const MAX_MB = 5;
                        const maxBytes = MAX_MB * 1024 * 1024;
                        if (file && file.size > maxBytes) {
                          setError(`Image must be 5 MB or smaller. Selected file is ${(file.size / (1024 * 1024)).toFixed(1)} MB.`);
                          setImageFile(null);
                          setImagePreview(null);
                          e.target.value = "";
                          return;
                        }
                        setError(null);
                        setImageFile(file);
                        if (file) {
                          setImagePreview(URL.createObjectURL(file));
                        } else {
                          setImagePreview(null);
                        }
                      }}
                      className="hidden"
                    />
                  </label>
                  <span className="text-sm text-gray-600 font-medium">
                    {imageFile ? imageFile.name : "No file chosen"}
                  </span>
                </div>
                <div className="w-full">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Course Preview"
                      className="border-2 border-gray-200 rounded-lg object-cover mx-auto shadow-sm"
                      style={{ width: 200, height: 112.5 }}
                    />
                  ) : (
                    <div
                      className="border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 bg-gray-50 mx-auto hover:border-gray-400 transition-colors"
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
            <div className="flex justify-between items-center pt-6 border-t border-gray-100">
              {/* AI Help Button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAIHelp}
                      disabled={
                        createCourseMutation.isPending || !isAIHelpEnabled
                      }
                      className={`flex items-center gap-2 text-sm px-4 py-2 ${
                        isAIHelpEnabled
                          ? "bg-gradient text-white"
                          : "bg-gray-100 text-gray-400 cursor-not-allowed"
                      }`}
                    >
                      <div className="size-5 flex items-center justify-center">
                        {createCourseMutation.isPending ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <Bot className="size-5" />
                        )}
                      </div>
                      <span>
                        {createCourseMutation.isPending
                          ? "Creating..."
                          : "AI Help"}
                      </span>
                    </Button>
                  </div>
                </TooltipTrigger>
                <TooltipContent>
                  <p>{getTooltipMessage()}</p>
                </TooltipContent>
              </Tooltip>

              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onOpenChange(false)}
                  disabled={createCourseMutation.isPending}
                  className="px-6 py-2 border-gray-300 text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createCourseMutation.isPending}
                  className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium shadow-sm hover:shadow-md transition-all duration-200"
                >
                  {createCourseMutation.isPending ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                      Creating...
                    </>
                  ) : (
                    "Create Course"
                  )}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Scheduled Course Modal - Rendered outside main dialog to avoid z-index issues */}
      <ScheduledCourseModal
        open={scheduledCourseModalOpen}
        onOpenChange={(open) => {
          setScheduledCourseModalOpen(open);
          if (!open) {
            hasOpenedScheduledModal.current = false;
          }
        }}
        defaultCourseName={watchedValues.courseTitle}
        defaultInstructorId={watchedValues.instructor}
        onSuccess={() => {
          // Close the main modal after successful scheduled course creation
          onOpenChange(false);
          if (onCreated) onCreated();
        }}
      />
    </>
  );
}
