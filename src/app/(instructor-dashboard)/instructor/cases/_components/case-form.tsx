"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { useInstructorCoursesForCases, useFlagTypes, useLearnersByCourseId, useCoachesByCourseId } from "@/hooks/use-case-data";
import { Loader2 } from "lucide-react";
import { useEffect } from "react";

const caseFormSchema = z.object({
  learnerId: z.string().min(1, "Learner is required"),
  courseId: z.string().min(1, "Course is required"),
  flagType: z.string().min(1, "Flag Type is required"),
  assignToId: z.string().min(1, "Assign To is required"),
  description: z.string().min(1, "Description is required"),
});

export type CaseFormData = z.infer<typeof caseFormSchema>;

interface CaseFormProps {
  onSubmit: (data: CaseFormData) => void;
  isLoading?: boolean;
  initialData?: Partial<CaseFormData>;
  onCancel?: () => void;
}

export function CaseForm({ onSubmit, isLoading = false, initialData, onCancel }: CaseFormProps) {
  const { data: courses = [], isLoading: isLoadingCourses } = useInstructorCoursesForCases();
  const { data: flagTypes = [], isLoading: isLoadingFlagTypes } = useFlagTypes();

  const form = useForm<CaseFormData>({
    resolver: zodResolver(caseFormSchema),
    defaultValues: {
      learnerId: initialData?.learnerId || "",
      courseId: initialData?.courseId || "",
      flagType: initialData?.flagType || "",
      assignToId: initialData?.assignToId || "",
      description: initialData?.description || "",
    },
  });

  // Watch courseId to fetch learners and coaches when course is selected
  const selectedCourseId = form.watch("courseId");
  const { data: learners = [], isLoading: isLoadingLearners } = useLearnersByCourseId(selectedCourseId);
  const { data: coaches = [], isLoading: isLoadingCoaches } = useCoachesByCourseId(selectedCourseId);

  // Map old flagType name to new flagTypeId when loading existing cases
  useEffect(() => {
    if (flagTypes.length > 0 && initialData?.flagType) {
      const currentFlagType = form.getValues("flagType");
      // Check if current value is a UUID (new format) or a name (old format)
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(currentFlagType);
      
      if (!isUUID) {
        // Try to find flag type by name (old format)
        const flagType = flagTypes.find((ft: any) => ft.name === currentFlagType);
        if (flagType && flagType.flagTypeId) {
          form.setValue("flagType", flagType.flagTypeId);
        }
      }
    }
  }, [flagTypes, initialData, form]);

  // Clear learner and assignTo selections when course changes
  useEffect(() => {
    const currentLearnerId = form.getValues("learnerId");
    const currentAssignToId = form.getValues("assignToId");
    
    if (!selectedCourseId) {
      // Clear selections when no course is selected
      if (currentLearnerId) {
        form.setValue("learnerId", "");
      }
      if (currentAssignToId) {
        form.setValue("assignToId", "");
      }
    } else {
      // Check if current learner is still in the new course's learners list
      if (currentLearnerId && learners.length > 0) {
        const learnerExists = learners.some(
          (learner: any) => (learner.userId || learner.id) === currentLearnerId
        );
        if (!learnerExists) {
          form.setValue("learnerId", "");
        }
      }
      
      // Check if current coach is still in the new course's coaches list
      if (currentAssignToId && coaches.length > 0) {
        const coachExists = coaches.some(
          (coach: any) => (coach.userId || coach.id) === currentAssignToId
        );
        if (!coachExists) {
          form.setValue("assignToId", "");
        }
      }
    }
  }, [selectedCourseId, learners.length, coaches.length, form]);

  // Transform data for dropdowns
  const learnerOptions = learners.map((learner: any) => {
    // Concatenate first and last name for full name display
    const firstName = learner.firstName || "";
    const lastName = learner.lastName || "";
    const fullName = `${firstName} ${lastName}`.trim() || learner.fullName || learner.name || learner.username || learner.email;
    
    return {
      value: learner.userId || learner.id,
      label: fullName,
    };
  });

  const coachOptions = coaches.map((coach: any) => {
    // Concatenate first and last name for full name display
    const firstName = coach.firstName || "";
    const lastName = coach.lastName || "";
    const fullName = `${firstName} ${lastName}`.trim() || coach.fullName || coach.name || coach.username || coach.email;
    
    return {
      value: coach.userId || coach.id,
      label: fullName,
    };
  });

  const courseOptions = courses.map((course: any) => ({
    value: course.courseId || course.id,
    label: course.title || course.name,
  }));

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* First Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Course - Must be selected first */}
          <FormField
            control={form.control}
            name="courseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    // Clear learner and assignTo when course changes
                    form.setValue("learnerId", "");
                    form.setValue("assignToId", "");
                  }}
                  value={field.value}
                  disabled={isLoading || isLoadingCourses}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Course" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isLoadingCourses ? (
                      <div className="flex items-center justify-center p-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : courseOptions.length === 0 ? (
                      <SelectItem value="no-courses" disabled>
                        No courses available
                      </SelectItem>
                    ) : (
                      courseOptions.map((course) => (
                        <SelectItem key={course.value} value={course.value}>
                          {course.label}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Learner Name - Disabled until course is selected */}
          <FormField
            control={form.control}
            name="learnerId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Learner Name</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoading || isLoadingLearners || !selectedCourseId}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue 
                        placeholder={!selectedCourseId ? "Select Course first" : "Select Learner"} 
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {!selectedCourseId ? (
                      <SelectItem value="no-course-selected" disabled>
                        Please select a course first
                      </SelectItem>
                    ) : isLoadingLearners ? (
                      <div className="flex items-center justify-center p-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : learnerOptions.length === 0 ? (
                      <SelectItem value="no-learners" disabled>
                        No learners enrolled in this course
                      </SelectItem>
                    ) : (
                      learnerOptions.map((learner) => (
                        <SelectItem key={learner.value} value={learner.value}>
                          {learner.label}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Flag Type */}
          <FormField
            control={form.control}
            name="flagType"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Flag Type</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoading || isLoadingFlagTypes}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isLoadingFlagTypes ? (
                      <div className="flex items-center justify-center p-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : flagTypes.length === 0 ? (
                      <SelectItem value="no-flag-types" disabled>
                        No flag types available
                      </SelectItem>
                    ) : (
                      flagTypes
                        .filter((flag: any) => flag.isActive !== false) // Only show active flag types
                        .map((flag: any) => (
                          <SelectItem key={flag.flagTypeId} value={flag.flagTypeId}>
                            {flag.label}
                          </SelectItem>
                        ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Second Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
          {/* Assign To - Disabled until course is selected */}
          <FormField
            control={form.control}
            name="assignToId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Assign To</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoading || isLoadingCoaches || !selectedCourseId}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue 
                        placeholder={!selectedCourseId ? "Select Course first" : "Select Coach"} 
                      />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {!selectedCourseId ? (
                      <SelectItem value="no-course-selected" disabled>
                        Please select a course first
                      </SelectItem>
                    ) : isLoadingCoaches ? (
                      <div className="flex items-center justify-center p-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : coachOptions.length === 0 ? (
                      <SelectItem value="no-coaches" disabled>
                        No coaches available for this course
                      </SelectItem>
                    ) : (
                      coachOptions.map((coach) => (
                        <SelectItem key={coach.value} value={coach.value}>
                          {coach.label}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          {/* Description */}
          <FormField
            control={form.control}
            name="description"
            render={({ field }) => (
              <FormItem className="md:col-span-2">
                <FormLabel>Description</FormLabel>
                <FormControl>
                  <Textarea
                    placeholder="Enter Description"
                    className="min-h-[100px]"
                    {...field}
                    disabled={isLoading}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Submit Button */}
        <div className="flex justify-end gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              if (onCancel) {
                onCancel();
              } else {
                form.reset();
              }
            }}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading}>
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              "Save Case"
            )}
          </Button>
        </div>
      </form>
    </Form>
  );
}

