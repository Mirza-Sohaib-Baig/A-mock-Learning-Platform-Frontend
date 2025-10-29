"use client";

import { Badge } from "@/components/ui/badge";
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
import { useUpdateCourse } from "@/hooks/use-instructor-courses";
import { Course } from "@/types/course";
import { zodResolver } from "@hookform/resolvers/zod";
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
  level: z.string().optional(),
  deliveryMode: z.string().optional(),
});

type FormData = z.infer<typeof formSchema>;

interface EditCourseModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  course: Course | null;
  onUpdated: () => void;
}

export function EditCourseModal({
  open,
  onOpenChange,
  course,
  onUpdated,
}: EditCourseModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const updateCourseMutation = useUpdateCourse();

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
      level: "",
      deliveryMode: "",
    },
  });

  // Reset form when course changes
  useEffect(() => {
    if (course) {
      reset({
        courseTitle: course.title || "",
        courseDescription: course.description || "",
        duration: course.duration?.toString() || "",
        language: course.language || "",
        level: course.level || "",
        deliveryMode: course.deliveryMode || "",
      });
    }
  }, [course, reset]);

  const onSubmit = async (data: FormData) => {
    if (!course) return;

    setIsSubmitting(true);
    try {
      await updateCourseMutation.mutateAsync({
        id: course.courseId,
        payload: {
          title: data.courseTitle,
          description: data.courseDescription,
          duration: data.duration ? parseInt(data.duration) : undefined,
          language: data.language,
          level: data.level,
          deliveryMode: data.deliveryMode,
        },
      });

      onOpenChange(false);
      onUpdated();
    } catch (error) {
      console.error("Error updating course:", error);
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
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Course</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label htmlFor="courseTitle">Course Title *</Label>
              <Controller
                name="courseTitle"
                control={control}
                render={({ field }) => (
                  <Input
                    {...field}
                    id="courseTitle"
                    placeholder="Enter course title"
                  />
                )}
              />
              {errors.courseTitle && (
                <p className="text-sm text-red-600">{errors.courseTitle.message}</p>
              )}
            </div>

            <div className="grid gap-2">
              <Label htmlFor="courseDescription">Description</Label>
              <Controller
                name="courseDescription"
                control={control}
                render={({ field }) => (
                  <Textarea
                    {...field}
                    id="courseDescription"
                    placeholder="Enter course description"
                    rows={3}
                  />
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Controller
                  name="duration"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="duration"
                      type="number"
                      placeholder="120"
                    />
                  )}
                />
                {errors.duration && (
                  <p className="text-sm text-red-600">{errors.duration.message}</p>
                )}
              </div>

              <div className="grid gap-2">
                <Label htmlFor="level">Level</Label>
                <Controller
                  name="level"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="level"
                      placeholder="Beginner"
                    />
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label htmlFor="language">Language</Label>
                <Controller
                  name="language"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="language"
                      placeholder="English"
                    />
                  )}
                />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="deliveryMode">Delivery Mode</Label>
                <Controller
                  name="deliveryMode"
                  control={control}
                  render={({ field }) => (
                    <Input
                      {...field}
                      id="deliveryMode"
                      placeholder="Online"
                    />
                  )}
                />
              </div>
            </div>

            {/* Course Info Display */}
            {course && (
              <div className="grid gap-2">
                <Label>Course Information</Label>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary">
                    Enrollment: {course.enrollmentCount || course.enrolledUsers || 0}
                  </Badge>
                  <Badge variant="secondary">
                    Created: {course.createdAt 
                      ? new Date(course.createdAt).toLocaleDateString()
                      : course.dateCreated 
                      ? new Date(course.dateCreated).toLocaleDateString()
                      : "N/A"
                    }
                  </Badge>
                  {course.instructorName && (
                    <Badge variant="secondary">
                      Instructor: {course.instructorName}
                    </Badge>
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button type="button" variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Updating..." : "Update Course"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}


