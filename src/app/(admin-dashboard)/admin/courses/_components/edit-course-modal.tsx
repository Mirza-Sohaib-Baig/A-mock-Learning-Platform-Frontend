"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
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
import { useState, useEffect } from "react";
import { useCourseById } from "@/hooks/use-courses";
import { toast } from "sonner";
import { useInstructors } from "@/hooks/use-users";
import { Course } from "@/types/course";

const formSchema = z.object({
  courseTitle: z.string().min(1, "Course title is required"),
  courseDescription: z.string().optional(),
  duration: z.string().optional(),
  language: z.string().optional(),
  instructor: z.string().min(1, "Instructor is required"),
  level: z.string().optional(),
  bucketUrl: z.string().optional(),
  githubUrl: z.string().optional(),
  deliveryMode: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface EditCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onUpdated?: () => void;
}

export function EditCourseModal({ open, onOpenChange, course, onUpdated }: EditCourseModalProps) {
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
      level: "",
      bucketUrl: "",
      githubUrl: "",
      deliveryMode: "",
    },
  });

  const [error, setError] = useState<string | null>(null);

  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Get update mutation using the course ID
  const { updateCourse, isUpdating } = useCourseById(course?.courseId || "");
  const { instructors, loading: instructorsLoading } = useInstructors();

  // Clean up image preview URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreview && imagePreview.startsWith('blob:')) {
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
    }
  }, [open, reset]);

  // Populate form when course data is available
  useEffect(() => {
    if (course && open) {
      reset({
        courseTitle: course.title || "",
        courseDescription: course.description || "",
        duration: course.duration?.toString() || "",
        language: course.language || "",
        instructor: course.instructor?.userId || "",
        level: course.level || "",
        bucketUrl: course.bucketUrl || "",
        githubUrl: course.githubRepoUrl || "",
        deliveryMode: course.deliveryMode || "",
      });
      
      if (course.imageUrl) {
        setImagePreview(course.imageUrl);
      }
    }
  }, [course, open, reset]);

  const onSubmit = async (data: FormData) => {
    if (!course?.courseId) return;
    
    setError(null);
    let imageUrl: string | undefined = course?.imageUrl || undefined;
    const MAX_VERCEL_FILE_SIZE = 4 * 1024 * 1024; // 4 MB

    // Handle image upload if a new file is selected
    if (imageFile) {
      if (imageFile.size && imageFile.size > MAX_VERCEL_FILE_SIZE) {
        setError(`Image is too large. Please upload a file under ${MAX_VERCEL_FILE_SIZE / (1024 * 1024)} MB.`);
        return;
      }
      // TODO: Implement image upload
      // For now, keep the existing image URL
    }

    const courseData = {
      title: data.courseTitle.trim(),
      description: data.courseDescription,
      duration: data.duration ? Number(data.duration) : undefined,
      language: data.language,
      instructorId: data.instructor,
      level: data.level,
      bucketUrl: data.bucketUrl,
      githubRepoUrl: data.githubUrl,
      deliveryMode: data.deliveryMode,
      imageUrl: imageUrl,
    };

    updateCourse(courseData);
  };

  // Close modal on successful update
  useEffect(() => {
    if (isUpdating === false && course) {
      // Check if the update was successful (no error state)
      onOpenChange(false);
      if (onUpdated) onUpdated();
    }
  }, [isUpdating, course, onOpenChange, onUpdated]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[600px] p-8 bg-white">
        <DialogHeader>
          <DialogTitle>Edit Course</DialogTitle>
        </DialogHeader>
        {!course ? (
          <div className="flex items-center justify-center py-8">
            <div className="text-gray-500">Course not found</div>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Course Title & Instructor */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label className="mb-2 block">Course Title</Label>
                <Controller
                  name="courseTitle"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter Course Title"
                      {...field}
                      className={`h-10 w-full ${errors.courseTitle ? "border-red-500" : ""}`}
                    />
                  )}
                />
                {errors.courseTitle && (
                  <span className="text-red-500 text-xs">{errors.courseTitle.message}</span>
                )}
              </div>
              <div>
                <Label className="mb-2 block">Instructor</Label>
                <Controller
                  name="instructor"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange} disabled={instructorsLoading}>
                      <SelectTrigger className={`h-10 w-full ${errors.instructor ? "border-red-500" : ""}`}>
                        <SelectValue placeholder={instructorsLoading ? "Loading instructors..." : "Select Instructor"} />
                      </SelectTrigger>
                      <SelectContent>
                        {instructors?.map((instructor) => (
                          <SelectItem key={instructor.userId} value={instructor.userId}>
                            {instructor.firstName} {instructor.lastName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.instructor && (
                  <span className="text-red-500 text-xs">{errors.instructor.message}</span>
                )}
              </div>
            </div>

            {/* Description */}
            <div className="mb-4">
              <Label className="mb-2 block">Description</Label>
              <Controller
                name="courseDescription"
                control={control}
                render={({ field }) => (
                  <Input
                    placeholder="Enter Course Description"
                    {...field}
                    className="h-10 w-full"
                  />
                )}
              />
            </div>

            {/* Duration & Language */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label className="mb-2 block">Duration (hours)</Label>
                <Controller
                  name="duration"
                  control={control}
                  render={({ field }) => (
                    <Input
                      type="number"
                      placeholder="Enter Duration"
                      {...field}
                      className="h-10 w-full"
                    />
                  )}
                />
              </div>
              <div>
                <Label className="mb-2 block">Language</Label>
                <Controller
                  name="language"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter Language"
                      {...field}
                      className="h-10 w-full"
                    />
                  )}
                />
              </div>
            </div>

            {/* Level & Delivery Mode */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label className="mb-2 block">Level</Label>
                <Controller
                  name="level"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10 w-full">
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
              <div>
                <Label className="mb-2 block">Delivery Mode</Label>
                <Controller
                  name="deliveryMode"
                  control={control}
                  render={({ field }) => (
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-10 w-full">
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

            {/* URLs */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div>
                <Label className="mb-2 block">Bucket URL</Label>
                <Controller
                  name="bucketUrl"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter Bucket URL"
                      {...field}
                      className="h-10 w-full"
                    />
                  )}
                />
              </div>
              <div>
                <Label className="mb-2 block">GitHub URL</Label>
                <Controller
                  name="githubUrl"
                  control={control}
                  render={({ field }) => (
                    <Input
                      placeholder="Enter GitHub URL"
                      {...field}
                      className="h-10 w-full"
                    />
                  )}
                />
              </div>
            </div>

            {/* Course Image */}
            <div className="mb-4">
              <Label className="mb-2 block">Course Image</Label>
              <div className="flex flex-col items-start gap-2">
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="course-image-upload-edit"
                    className="inline-block px-4 py-2 bg-blue-600 text-white rounded cursor-pointer hover:bg-blue-700 transition text-center"
                  >
                    Choose File
                    <input
                      id="course-image-upload-edit"
                      type="file"
                      accept="image/*"
                      onChange={e => {
                        const file = e.target.files?.[0] || null;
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
                  <span className="text-xs text-gray-500">
                    {imageFile ? imageFile.name : "No file chosen"}
                  </span>
                </div>
                <div className="mt-2">
                  {imagePreview ? (
                    <img
                      src={imagePreview}
                      alt="Course Preview"
                      className="border rounded object-cover mx-auto"
                      style={{ width: 160, height: 90 }}
                    />
                  ) : (
                    <div
                      className="border rounded flex items-center justify-center text-gray-400 bg-gray-50 mx-auto"
                      style={{ width: 160, height: 90 }}
                    >
                      No Image
                    </div>
                  )}
                </div>
                <span className="text-xs text-gray-400 mt-1">
                  For best results, use an image with a 16:9 aspect ratio.
                </span>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {/* Submit Button */}
            <div className="flex justify-end gap-3 mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => onOpenChange(false)}
                disabled={isUpdating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isUpdating}
                className="bg-blue-600 hover:bg-blue-700"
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