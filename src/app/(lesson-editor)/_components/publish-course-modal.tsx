"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useUpdateCourse } from "@/hooks/use-instructor-courses";
import { Course } from "@/types/course";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { useInstructors, useStudents } from "@/hooks/use-users";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Check, MoreVertical, Search } from "lucide-react";

const formSchema = z.object({
  courseTitle: z.string().min(1, "Course title is required"),
  courseDescription: z.string().optional(),
  duration: z
    .string()
    .optional()
    .refine((val) => {
      if (!val || val === "") return true;
      const num = Number(val);
      return !isNaN(num) && num > 0 && Number.isInteger(num);
    }, "Duration must be a positive whole number greater than 0"),
  language: z.string().optional(),
  instructor: z.string().min(1, "Instructor is required"),
  students: z.array(z.string()).optional(),
  level: z.string().optional(),
  deliveryMode: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface PublishCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onPublished?: () => void;
}

export function PublishCourseModal({
  open,
  onOpenChange,
  course,
  onPublished,
}: PublishCourseModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [studentsOpen, setStudentsOpen] = useState(false);

  const updateCourseMutation = useUpdateCourse();
  const { instructors, loading: instructorsLoading } = useInstructors(open, course?.organizationId);
  const { students, loading: studentsLoading } = useStudents(open);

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
      level: "",
      deliveryMode: "",
    },
  });

  // Populate form when course is available
  useEffect(() => {
    if (course && open) {
      const enrolledStudentIds =
        course.enrolledStudents?.map((student) => student.userId) || [];

      reset({
        courseTitle: course.title || "",
        courseDescription: course.description || "",
        duration: course.duration?.toString() || "",
        language: course.language || "",
        instructor: course.instructor?.userId || "",
        students: enrolledStudentIds,
        level: course.level || "",
        deliveryMode: course.deliveryMode || "",
      });

      if (course.imageUrl) {
        setImagePreview(course.imageUrl);
      }
    }
  }, [course, open, reset]);

  // Clean up image preview URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Reset form when modal closes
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
    if (!course?.courseId) {
      setError("Course ID is missing");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      if (imageFile && imageFile.size > MAX_COURSE_IMAGE_SIZE) {
        setError(
          `Image is too large. Please upload a file under ${MAX_COURSE_IMAGE_SIZE / (1024 * 1024)} MB.`
        );
        setIsSubmitting(false);
        return;
      }

      const courseData = {
        title: data.courseTitle.trim(),
        description: data.courseDescription,
        duration: data.duration ? Number(data.duration) : undefined,
        language: data.language,
        instructorId: data.instructor,
        studentIds: Array.isArray(data.students) ? data.students : [],
        level: data.level,
        deliveryMode: data.deliveryMode,
        imageFile: imageFile || undefined,
      };

      await updateCourseMutation.mutateAsync({
        id: course.courseId,
        payload: courseData,
      });

      onOpenChange(false);
      if (onPublished) {
        onPublished();
      }
    } catch (error: any) {
      console.error("Error publishing course:", error);
      setError(error?.response?.data?.message || "Failed to publish course");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-[95vw] w-auto min-w-[1200px] max-h-[90vh] overflow-y-auto overflow-x-visible bg-white p-8">
        <DialogHeader className="pb-4 border-b border-gray-200 mb-6">
          <DialogTitle className="text-2xl font-semibold text-gray-900">
            {course?.title || "Publish Course"}
          </DialogTitle>
        </DialogHeader>

        {!course ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Course not found</div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Course Details Section */}
            <div className="space-y-5">
                {/* Course Title, Instructor, and Duration - Same Row */}
                <div className="grid grid-cols-[2fr_2.5fr_1.5fr] gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="courseTitle" className="text-sm font-medium text-gray-700">
                      Course Title
                    </Label>
                    <Controller
                      name="courseTitle"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="courseTitle"
                          placeholder="Enter Course Title"
                          {...field}
                          className={`h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 ${
                            errors.courseTitle ? "border-red-500" : ""
                          }`}
                        />
                      )}
                    />
                    {errors.courseTitle && (
                      <span className="text-red-500 text-xs mt-1 block">
                        {errors.courseTitle.message}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instructor" className="text-sm font-medium text-gray-700">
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
                            className={`h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 w-full ${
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
                      <span className="text-red-500 text-xs mt-1 block">
                        {errors.instructor.message}
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="duration" className="text-sm font-medium text-gray-700">
                      Duration
                    </Label>
                    <Controller
                      name="duration"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="duration"
                          type="number"
                          placeholder="Enter Duration"
                          min="1"
                          step="1"
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value;
                            if (value === "" || /^[1-9][0-9]*$/.test(value)) {
                              field.onChange(value);
                            }
                          }}
                          onKeyDown={(e) => {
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
                          className={`h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 w-full ${
                            errors.duration ? "border-red-500" : ""
                          }`}
                        />
                      )}
                    />
                    {errors.duration && (
                      <span className="text-red-500 text-xs mt-1 block">
                        {errors.duration.message}
                      </span>
                    )}
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-2">
                  <Label htmlFor="courseDescription" className="text-sm font-medium text-gray-700">
                    Course Description
                  </Label>
                  <Controller
                    name="courseDescription"
                    control={control}
                    render={({ field }) => (
                      <Textarea
                        id="courseDescription"
                        placeholder="Enter Course Description"
                        {...field}
                        rows={4}
                        className="border-gray-300 focus:border-blue-500 focus:ring-blue-500 resize-none"
                      />
                    )}
                  />
                </div>

                {/* Course Image, Level, and Language - Same Row */}
                <div className="grid grid-cols-[1fr_2fr_2fr] gap-4">
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-gray-700">Course Image</Label>
                    <div className="flex flex-col items-start gap-3">
                      {imagePreview ? (
                        <img
                          src={imagePreview}
                          alt="Course Preview"
                          className="border border-gray-300 rounded-lg object-cover shadow-sm"
                          style={{ width: 200, height: 112.5 }}
                        />
                      ) : (
                        <div
                          className="border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center text-gray-400 bg-gray-50"
                          style={{ width: 200, height: 112.5 }}
                        >
                          <div className="text-center">
                            <div className="text-2xl mb-2">📷</div>
                            <div className="text-sm">No Image</div>
                          </div>
                        </div>
                      )}
                      <label
                        htmlFor="course-image-upload-publish"
                        className="inline-flex items-center px-5 py-2.5 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700 text-sm font-medium transition-colors"
                      >
                        Choose File
                        <input
                          id="course-image-upload-publish"
                          type="file"
                          accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                          onChange={(e) => {
                            const file = e.target.files?.[0] || null;
                            const MAX_MB = 5;
                            const maxBytes = MAX_MB * 1024 * 1024;
                            if (file && file.size > maxBytes) {
                              setError(`Image must be 5 MB or smaller. Selected file is ${(file.size / (1024 * 1024)).toFixed(1)} MB.`);
                              setImageFile(null);
                              setImagePreview(course?.imageUrl || null);
                              e.target.value = "";
                              return;
                            }
                            setError(null);
                            setImageFile(file);
                            if (file) {
                              setImagePreview(URL.createObjectURL(file));
                            } else {
                              setImagePreview(course?.imageUrl || null);
                            }
                          }}
                          className="hidden"
                        />
                      </label>
                      <p className="text-xs text-gray-500">
                        For best results, use an image with a 16:9 aspect ratio. Max supported size: 5 MB.
                      </p>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="level" className="text-sm font-medium text-gray-700">
                      Level
                    </Label>
                    <Controller
                      name="level"
                      control={control}
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 w-full">
                            <SelectValue placeholder="Select Level" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Beginner">Beginner</SelectItem>
                            <SelectItem value="Intermediate">Intermediate</SelectItem>
                            <SelectItem value="Advanced">Advanced</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="language" className="text-sm font-medium text-gray-700">
                      Language
                    </Label>
                    <Controller
                      name="language"
                      control={control}
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 w-full">
                            <SelectValue placeholder="Select Language" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="English">English</SelectItem>
                            <SelectItem value="Spanish">Spanish</SelectItem>
                            <SelectItem value="French">French</SelectItem>
                            <SelectItem value="German">German</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                </div>
            </div>

            {/* User Management Section */}
            <div className="space-y-4 pt-6 border-t border-gray-200">
                <Controller
                  name="students"
                  control={control}
                  render={({ field }) => {
                    // Get existing enrolled student IDs
                    const existingEnrolledIds = course?.enrolledStudents?.map(s => s.userId) || [];
                    // Get newly selected student IDs
                    const selectedIds = Array.isArray(field.value) ? field.value : [];
                    // Combine and deduplicate
                    const allStudentIds = [...new Set([...existingEnrolledIds, ...selectedIds])];
                    
                    // Create a map of all students (existing + newly selected)
                    const allStudentsMap = new Map();
                    
                    // Add existing enrolled students
                    course?.enrolledStudents?.forEach(student => {
                      allStudentsMap.set(student.userId, {
                        userId: student.userId,
                        firstName: student.firstName,
                        lastName: student.lastName,
                        email: student.email,
                        enrollmentDate: student.enrollmentDate,
                        isExisting: true
                      });
                    });
                    
                    // Add newly selected students from the students list
                    selectedIds.forEach(studentId => {
                      if (!allStudentsMap.has(studentId)) {
                        const student = students.find(s => s.userId === studentId);
                        if (student) {
                          allStudentsMap.set(studentId, {
                            userId: student.userId,
                            firstName: student.firstName || student.fullName?.split(' ')[0] || '',
                            lastName: student.lastName || student.fullName?.split(' ').slice(1).join(' ') || '',
                            email: student.email || '',
                            enrollmentDate: new Date().toISOString(),
                            isExisting: false
                          });
                        }
                      }
                    });
                    
                    const allStudents = Array.from(allStudentsMap.values());
                    
                    return (
                      <div className="space-y-4">
                        {/* Search and Add Users */}
                        <div className="flex gap-3">
                          <Popover open={studentsOpen} onOpenChange={setStudentsOpen}>
                            <PopoverTrigger asChild>
                              <div className="relative flex-1">
                                <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                                  <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 16 16"
                                    fill="none"
                                    xmlns="http://www.w3.org/2000/svg"
                                  >
                                    <defs>
                                      <linearGradient id="searchGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#3B82F6" />
                                        <stop offset="100%" stopColor="#8B5CF6" />
                                      </linearGradient>
                                    </defs>
                                    <path
                                      d="M7.333 12.667A5.333 5.333 0 1 0 7.333 2a5.333 5.333 0 0 0 0 10.667ZM14 14l-2.9-2.9"
                                      stroke="url(#searchGradient)"
                                      strokeWidth="1.5"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    />
                                  </svg>
                                </div>
                                <Input
                                  type="text"
                                  placeholder="Search users..."
                                  className="pl-10 h-11 border-gray-300 focus:border-blue-500 focus:ring-blue-500 cursor-pointer"
                                  onClick={() => setStudentsOpen(true)}
                                  readOnly
                                />
                              </div>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-[400px] p-0 shadow-xl border border-gray-200"
                              align="start"
                            >
                              <Command shouldFilter={true}>
                                <CommandInput placeholder="Search users..." />
                                <CommandList>
                                  <CommandEmpty>No users found.</CommandEmpty>
                                  <CommandGroup>
                                    {studentsLoading ? (
                                      <div className="text-center text-gray-500 py-4">
                                        Loading users...
                                      </div>
                                    ) : students.length === 0 ? (
                                      <div className="text-center text-gray-500 py-4">
                                        No users available
                                      </div>
                                    ) : (
                                      students
                                        .filter((student) => student.userId)
                                        .map((student) => {
                                          const currentValue = Array.isArray(
                                            field.value
                                          )
                                            ? field.value
                                            : [];
                                          const isSelected = currentValue.includes(
                                            student.userId
                                          );
                                          return (
                                            <CommandItem
                                              key={student.userId}
                                              value={`${student.fullName || ""} ${student.userId}`.trim()}
                                              onSelect={() => {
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
                                                  {isSelected ? (
                                                    <Check className="h-4 w-4 text-blue-600" />
                                                  ) : (
                                                    <div className="w-4 h-4 border-2 border-gray-300 rounded" />
                                                  )}
                                                </div>
                                                <span>{student.fullName}</span>
                                              </div>
                                            </CommandItem>
                                          );
                                        })
                                    )}
                                  </CommandGroup>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => setStudentsOpen(true)}
                            className="h-11 bg-gray-800 text-white hover:bg-gray-700 border-gray-800 whitespace-nowrap font-medium"
                          >
                            Add Users
                          </Button>
                        </div>

                        {/* Enrolled Users Table */}
                        <div className="border border-gray-200 rounded-lg overflow-hidden">
                          <Table className="w-full">
                            <TableHeader>
                              <TableRow className="bg-gray-50 border-b border-gray-200">
                                <TableHead className="text-sm font-semibold text-gray-700 w-[180px] py-3">
                                  Name
                                </TableHead>
                                <TableHead className="text-sm font-semibold text-gray-700 w-[250px] py-3">
                                  Email
                                </TableHead>
                                <TableHead className="text-sm font-semibold text-gray-700 w-[140px] py-3">
                                  Enrolled Date
                                </TableHead>
                                <TableHead className="text-sm font-semibold text-gray-700 w-[140px] py-3">
                                  Last Active
                                </TableHead>
                                <TableHead className="text-sm font-semibold text-gray-700 w-[120px] py-3">
                                  Status
                                </TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {allStudents.length > 0 ? (
                                allStudents.map((student, index) => (
                                  <TableRow 
                                    key={student.userId}
                                    className="border-b border-gray-100 hover:bg-gray-50"
                                  >
                                    <TableCell className="text-sm text-gray-900 whitespace-nowrap py-3">
                                      {student.firstName} {student.lastName}
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-900 whitespace-nowrap py-3">
                                      {student.email || "-"}
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-900 whitespace-nowrap py-3">
                                      {student.enrollmentDate
                                        ? new Date(
                                            student.enrollmentDate
                                          ).toLocaleDateString()
                                        : "-"}
                                    </TableCell>
                                    <TableCell className="text-sm text-gray-900 whitespace-nowrap py-3">-</TableCell>
                                    <TableCell className="text-sm py-3">
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-gray-900">Active</span>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            // Remove from selected if not existing
                                            if (!student.isExisting) {
                                              const currentValue = Array.isArray(field.value) ? field.value : [];
                                              field.onChange(currentValue.filter(id => id !== student.userId));
                                            }
                                          }}
                                          className="text-gray-400 hover:text-gray-600 flex-shrink-0 p-1 rounded hover:bg-gray-100"
                                        >
                                          <MoreVertical className="h-4 w-4" />
                                        </button>
                                      </div>
                                    </TableCell>
                                  </TableRow>
                                ))
                              ) : (
                                <TableRow>
                                  <TableCell colSpan={5} className="text-center py-8">
                                    <div className="flex justify-center gap-4 text-sm text-gray-400">
                                      <span>-</span>
                                      <span>-</span>
                                      <span>-</span>
                                      <span>-</span>
                                      <span>-</span>
                                    </div>
                                  </TableCell>
                                </TableRow>
                              )}
                            </TableBody>
                          </Table>
                        </div>
                      </div>
                    );
                  }}
                />
            </div>

            {/* Error Display */}
            {error && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                <p className="text-red-600 text-sm font-medium">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-6 border-t border-gray-200 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-6 py-2.5 border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2 inline-block" />
                    Publishing...
                  </>
                ) : (
                  "Submit"
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}

