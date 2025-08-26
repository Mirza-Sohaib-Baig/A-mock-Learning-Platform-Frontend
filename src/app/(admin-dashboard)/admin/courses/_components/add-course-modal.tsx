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
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import { useCreateCourse } from "@/hooks/use-courses";
import { useInstructors, useStudents } from "@/hooks/use-users";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";

const formSchema = z.object({
  courseTitle: z.string().min(1, "Course title is required"),
  courseDescription: z.string().optional(),
  duration: z.string().optional(),
  language: z.string().optional(),
  instructor: z.string().min(1, "Instructor is required"),
  students: z.array(z.string()).optional(),
  level: z.string().optional(),
  bucketUrl: z.string().optional(),
  githubUrl: z.string().optional(),
  deliveryMode: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface AddCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

export function AddCourseModal({ open, onOpenChange, onCreated }: AddCourseModalProps) {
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
      bucketUrl: "",
      githubUrl: "",
      deliveryMode: "",
    },
  });

  const [error, setError] = useState<string | null>(null);

  // Image upload state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Clean up image preview URL on unmount
  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  // Clear form when modal closes
  useEffect(() => {
    if (!open) {
      reset(undefined, { keepErrors: false });
      setImageFile(null);
      setImagePreview(null);
      setError(null);
    }
  }, [open, reset]);

  const createCourseMutation = useCreateCourse();
  const { instructors, loading: instructorsLoading } = useInstructors(open);
  const { students, loading: studentsLoading } = useStudents(open);

  const onSubmit = async (data: FormData) => {
    setError(null);
    let imageUrl: string | undefined = undefined; // Changed from ""
    const MAX_VERCEL_FILE_SIZE = 4 * 1024 * 1024; // 4 MB

    // Handle image upload if a file is selected
    if (imageFile) {
      if (imageFile.size && imageFile.size > MAX_VERCEL_FILE_SIZE) {
        setError(`Image is too large. Please upload a file under ${MAX_VERCEL_FILE_SIZE / (1024 * 1024)} MB.`);
        return;
      }
      // TODO: Uncomment this when we have the upload image endpoint
      
      // const formData = new FormData();
      // formData.append("file", imageFile);
      // formData.append("bucketType", "course");
      // const uploadResponse = await fetch("/api/uploadImage", {
      //   method: "POST",
      //   body: formData,
      // });

      // if (!uploadResponse.ok) {
      //   throw new Error("Failed to upload image");
      // }

      // const uploadData = await uploadResponse.json();
      // imageUrl = uploadData.url;
    }
    const courseData = {
      title: data.courseTitle,
      description: data.courseDescription,
      duration: data.duration ? Number(data.duration) : undefined,
      language: data.language,
      instructorId: data.instructor,
      students: data.students || [],
      level: data.level,
      bucketUrl: data.bucketUrl,
      githubRepoUrl: data.githubUrl,
      deliveryMode: data.deliveryMode,
      imageUrl: imageUrl,
    }
    console.log("courseData", courseData)
    // Use mutation instead of manual API call
    createCourseMutation.mutate({
      title: data.courseTitle,
      description: data.courseDescription,
      duration: data.duration ? Number(data.duration) : undefined,
      language: data.language,
      instructorId: data.instructor,
      level: data.level,
      bucketUrl: data.bucketUrl,
      githubRepoUrl: data.githubUrl,
      deliveryMode: data.deliveryMode,
      imageUrl: imageUrl || undefined, // Only send imageUrl if it has a value
    });
  };

  useEffect(() => {
    if (createCourseMutation.isSuccess) {
      onOpenChange(false);
      if (onCreated) onCreated();
    }
  }, [createCourseMutation.isSuccess, onOpenChange, onCreated]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[600px] p-8 bg-white">
        <DialogHeader>
          <DialogTitle>Add New Course</DialogTitle>
        </DialogHeader>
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
                      {!instructorsLoading && instructors.length === 0 && (
                        <SelectItem value="no-instructors" disabled>
                          No instructors available
                        </SelectItem>
                      )}
                      {!instructorsLoading && instructors.map((instructor) => (
                        <SelectItem key={instructor.userId} value={instructor.userId}>
                          {instructor.fullName || instructor.name || `${instructor.firstName || ""} ${instructor.lastName || ""}`.trim()}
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

          {/* Students */}
          <div className="mb-4">
            <Label className="mb-2 block">Students</Label>
            <Controller
              name="students"
              control={control}
              render={({ field }) => (
                <div className="space-y-3">
                  {/* Selected Count */}
                  {field.value && field.value.length > 0 && (
                    <div className="text-sm text-gray-600 bg-blue-50 px-3 py-2 rounded-md">
                      {field.value.length} student{field.value.length === 1 ? '' : 's'} selected
                    </div>
                  )}
                  
                  {/* Search Input */}
                  <div className="relative">
                    <Input
                      placeholder="Search students..."
                      className="pl-10"
                      onChange={(e) => {
                        // TODO: Implement search functionality
                      }}
                    />
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  </div>
                  
                  {/* Students List */}
                  <div className="border border-gray-200 rounded-lg p-3 max-h-48 overflow-y-auto bg-gray-50">
                    {studentsLoading ? (
                      <div className="text-center text-gray-500 py-4">Loading students...</div>
                    ) : students.length === 0 ? (
                      <div className="text-center text-gray-500 py-4">No students found</div>
                    ) : (
                      <div className="space-y-2">
                        {students.map((student) => (
                          <label key={student.userId} className="flex items-center space-x-3 cursor-pointer hover:bg-gray-100 p-2 rounded">
                            <input
                              type="checkbox"
                              checked={field.value?.includes(student.userId) || false}
                              onChange={(e) => {
                                const currentValue = field.value || [];
                                if (e.target.checked) {
                                  field.onChange([...currentValue, student.userId]);
                                } else {
                                  field.onChange(currentValue.filter(id => id !== student.userId));
                                }
                              }}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">{student.fullName}</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
            />
            {errors.students && (
              <span className="text-red-500 text-xs">{errors.students.message}</span>
            )}
          </div>

          {/* Course Description */}
          <div className="mb-4">
            <Label className="mb-2 block">Course Description</Label>
            <Controller
              name="courseDescription"
              control={control}
              render={({ field }) => (
                <Input
                  placeholder="Enter Description"
                  {...field}
                  className="h-10 w-full"
                />
              )}
            />
          </div>

          {/* Two-column grid for the rest */}
          <div className="grid grid-cols-2 gap-4 mb-4">
            <div>
              <Label className="mb-2 block">Duration (Hours)</Label>
              <Controller
                name="duration"
                control={control}
                render={({ field }) => (
                  <Input placeholder="Enter Duration" {...field} className="h-10 w-full" />
                )}
              />
            </div>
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
              <Label className="mb-2 block">Language</Label>
              <Controller
                name="language"
                control={control}
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="h-10 w-full">
                      <SelectValue placeholder="Select Language" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Spanish">Spanish</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="German">German</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
            <div>
              <Label className="mb-2 block">Bucket URL</Label>
              <Controller
                name="bucketUrl"
                control={control}
                render={({ field }) => (
                  <Input placeholder="Enter Bucket URL" {...field} className="h-10 w-full" />
                )}
              />
            </div>
            <div>
              <Label className="mb-2 block">GitHub Repository URL</Label>
              <Controller
                name="githubUrl"
                control={control}
                render={({ field }) => (
                  <Input placeholder="Enter GitHub URL" {...field} className="h-10 w-full" />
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

          {/* Course Image at the bottom */}
          <div className="mb-4">
            <Label className="mb-2 block">Course Image</Label>
            <div className="flex flex-col items-start gap-2">
              <div className="flex items-center gap-3">
                <label
                  htmlFor="course-image-upload"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded cursor-pointer hover:bg-blue-700 transition text-center"
                >
                  Choose File
                  <input
                    id="course-image-upload"
                    type="file"
                    accept="image/*"
                    onChange={e => {
                      const file = e.target.files?.[0] || null;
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

          {/* Action Buttons */}
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={createCourseMutation.isPending}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
              disabled={createCourseMutation.isPending}
              onClick={handleSubmit(onSubmit)}
            >
              {createCourseMutation.isPending ? "Submitting..." : "Submit"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
