"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { DatePicker } from "@/components/ui/date-picker";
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
import { Textarea } from "@/components/ui/textarea";
import { useCoursesList, useCourseById } from "@/hooks/use-courses";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminFromWhoami } from "@/lib/whoami-permissions";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { toast } from "sonner";

// Validation schema - base schema for all forms
const baseExamDetailSchema = z.object({
  examTitle: z.string().min(1, "Exam title is required"),
  course: z.string().min(1, "Course is required"),
  duration: z
    .string()
    .min(1, "Duration is required")
    .refine((val) => {
      const num = parseInt(val);
      return !isNaN(num) && num >= 30;
    }, "Duration must be at least 30 minutes"),
});

// Extended schema for regular exams
const fullExamDetailSchema = baseExamDetailSchema.extend({
  examType: z.enum([
    "final",
    "midterm",
    "quiz",
    "assignment",
    "practical",
    "project",
    "homework",
    "pre_assessment",
    "post_assessment",
  ]),
  noOfAttempt: z.string().min(1, "Number of attempts is required"),
  passingScore: z.string().min(1, "Passing score is required"),
  examScore: z.string().min(1, "Exam score is required"),
  examInstructions: z.string().min(1, "Exam instructions are required"),
  date: z.date({
    required_error: "Date is required",
    invalid_type_error: "Please select a valid date",
  }),
  description: z.string().min(1, "Description is required"),
  organizationId: z.string().optional(), // Optional for super admin
});

// Simplified schema for assessments
const assessmentDetailSchema = baseExamDetailSchema.extend({
  examType: z.enum(["pre_assessment", "post_assessment"]),
  examInstructions: z.string().optional(),
  description: z.string().optional(),
  organizationId: z.string().optional(), // Optional for super admin
});

type ExamDetailFormData = z.infer<typeof fullExamDetailSchema>;
type AssessmentDetailFormData = z.infer<typeof assessmentDetailSchema>;

// Mock data for dropdowns
const examTypes = [
  { value: "final", label: "Final" },
  { value: "midterm", label: "Midterm" },
  { value: "quiz", label: "Quiz" },
  { value: "assignment", label: "Assignment" },
  { value: "practical", label: "Practical" },
  { value: "project", label: "Project" },
  { value: "homework", label: "Homework" },
];

interface DetailFormProps {
  onSubmit?: (data: any) => void;
  isLoading?: boolean;
  formRef?: React.RefObject<{ submit: () => void } | null>;
  examType?: string; // Add exam type to differentiate localStorage keys
  clearFormData?: boolean; // Add flag to clear form data when starting new
  savedExamData?: {
    title?: string;
    description?: string;
    courseId?: string;
    duration?: number;
    examScore?: string | number;
    totalMarks?: number; // API uses totalMarks instead of examScore
    passingScore?: string | number;
    examDate?: string;
    maxAttempts?: number;
    instructions?: string;
    examCategory?: string;
    examSubtype?: string;
    examType?: string;
  };
  assessmentType?: "pre_assessment" | "post_assessment"; // For assessments - makes field read-only when provided
  allowAssessmentTypeSelection?: boolean; // Allow user to select assessment type (enabled dropdown)
  onAssessmentTypeChange?: (type: "pre_assessment" | "post_assessment") => void; // Callback when assessment type changes
  disableCourseChange?: boolean; // Disable course dropdown when editing assessments
}

export function DetailForm({
  onSubmit,
  isLoading,
  formRef,
  examType = "practicum", // Default to practicum for backward compatibility
  clearFormData = false, // Default to false for backward compatibility
  savedExamData,
  assessmentType, // For assessments
  allowAssessmentTypeSelection = false, // Allow assessment type selection
  onAssessmentTypeChange, // Callback for assessment type change
  disableCourseChange = false, // Disable course change when editing assessments
}: DetailFormProps) {
  // Fetch courses data
  const {
    data: coursesData,
    isLoading: isLoadingCourses,
    error: coursesError,
  } = useCoursesList();
  
  // Super admin detection
  const { whoamiUser } = useAuth();
  const isSuperAdmin = isSuperadminFromWhoami(whoamiUser);
  
  // Fetch organizations only if super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isSuperAdmin);
  
  // State for selected organization
  const [selectedOrganizationId, setSelectedOrganizationId] = React.useState<string>("");

  // Debug logging
  console.log("Courses data debug:", {
    coursesData,
    isLoadingCourses,
    coursesError,
    isArray: Array.isArray(coursesData),
    length: coursesData?.length,
    type: typeof coursesData,
    keys: coursesData ? Object.keys(coursesData) : null,
    fullData: JSON.stringify(coursesData, null, 2),
  });

  // Clear localStorage BEFORE form initialization if clearFormData is true
  // This must happen synchronously before getStoredFormData() is called
  if (clearFormData && typeof window !== "undefined") {
    const localStorageKey = `${examType}-exam-form-data`;
    localStorage.removeItem(localStorageKey);
    console.log(`Cleared localStorage data for ${examType} before form initialization`);
  }

  // Check for localStorage data to restore form state
  const getStoredFormData = () => {
    // Don't load from localStorage if clearFormData is true or if we have savedExamData (edit mode)
    if (clearFormData || (savedExamData && Object.keys(savedExamData).length > 0)) {
      // Return empty/default values or saved exam data
      // If allowAssessmentTypeSelection is true, default to pre_assessment
      const defaultExamType = allowAssessmentTypeSelection 
        ? "pre_assessment" 
        : (savedExamData?.examSubtype || savedExamData?.examCategory || assessmentType || "final");
      
      return {
        examTitle: savedExamData?.title || "",
        examType: defaultExamType as
          | "final"
          | "midterm"
          | "quiz"
          | "assignment"
          | "practical"
          | "project"
          | "homework"
          | "pre_assessment"
          | "post_assessment",
        noOfAttempt: savedExamData?.maxAttempts?.toString() || "",
        course: savedExamData?.courseId || "",
        passingScore: savedExamData?.passingScore?.toString() || "",
        examScore: savedExamData?.examScore?.toString() || "",
        examInstructions: savedExamData?.instructions || "",
        duration: savedExamData?.duration?.toString() || "",
        date: savedExamData?.examDate
          ? new Date(savedExamData.examDate)
          : new Date(),
        description: savedExamData?.description || "",
      };
    }

    try {
      // Try to get data from localStorage for the specific exam type
      const localStorageKey = `${examType}-exam-form-data`;
      const storedData = localStorage.getItem(localStorageKey);

      if (storedData) {
        const parsed = JSON.parse(storedData);

        // If allowAssessmentTypeSelection is true, default to pre_assessment
        const defaultExamType = allowAssessmentTypeSelection
          ? (parsed.examType || "pre_assessment")
          : (parsed.examType ||
            savedExamData?.examSubtype ||
            savedExamData?.examCategory ||
            assessmentType ||
            "final");

        return {
          examTitle: parsed.examTitle || savedExamData?.title || "",
          examType: defaultExamType as
            | "final"
            | "midterm"
            | "quiz"
            | "assignment"
            | "practical"
            | "project"
            | "homework"
            | "pre_assessment"
            | "post_assessment",
          noOfAttempt:
            parsed.noOfAttempt || savedExamData?.maxAttempts?.toString() || "",
          course: parsed.course || savedExamData?.courseId || "",
          passingScore:
            parsed.passingScore ||
            savedExamData?.passingScore?.toString() ||
            "",
          examScore:
            parsed.examScore || savedExamData?.examScore?.toString() || "",
          examInstructions:
            parsed.examInstructions || savedExamData?.instructions || "",
          duration:
            parsed.duration || savedExamData?.duration?.toString() || "",
          date: parsed.date
            ? new Date(parsed.date)
            : savedExamData?.examDate
            ? new Date(savedExamData.examDate)
            : new Date(),
          description: parsed.description || savedExamData?.description || "",
        };
      }
    } catch (error) {
      console.error("Error parsing localStorage data:", error);
    }

    // Fallback to saved exam data
    // If allowAssessmentTypeSelection is true, default to pre_assessment
    const defaultExamType = allowAssessmentTypeSelection
      ? "pre_assessment"
      : (savedExamData?.examSubtype || savedExamData?.examCategory || assessmentType || "final");
    
    return {
      examTitle: savedExamData?.title || "",
      examType: defaultExamType as
        | "final"
        | "midterm"
        | "quiz"
        | "assignment"
        | "practical"
        | "project"
        | "homework"
        | "pre_assessment"
        | "post_assessment",
      noOfAttempt: savedExamData?.maxAttempts?.toString() || "",
      course: savedExamData?.courseId || "",
      passingScore: savedExamData?.passingScore?.toString() || "",
      examScore: savedExamData?.examScore?.toString() || "",
      examInstructions: savedExamData?.instructions || "",
      duration: savedExamData?.duration?.toString() || "",
      date: savedExamData?.examDate
        ? new Date(savedExamData.examDate)
        : new Date(),
      description: savedExamData?.description || "",
    };
  };

  const form = useForm({
    resolver: zodResolver(
      (assessmentType || allowAssessmentTypeSelection) ? assessmentDetailSchema : fullExamDetailSchema
    ) as any,
    defaultValues: getStoredFormData(),
  });

  // Clear localStorage data when clearFormData is true or when examType changes
  React.useEffect(() => {
    if (clearFormData) {
      // Clear the current exam type's form data
      const localStorageKey = `${examType}-exam-form-data`;
      localStorage.removeItem(localStorageKey);
      console.log(`Cleared localStorage data for ${examType}`);
    }

    // Also clear other exam types' data to prevent cross-contamination
    const examTypes = ["practicum", "proctored", "practice_assignment"];
    examTypes.forEach((type) => {
      if (type !== examType) {
        localStorage.removeItem(`${type}-exam-form-data`);
      }
    });
  }, [examType, clearFormData]);

  // Update form values when savedExamData changes (for edit mode)
  React.useEffect(() => {
    console.log("DetailForm - useEffect triggered", {
      savedExamData,
      hasData: savedExamData && Object.keys(savedExamData).length > 0,
    });

    // If we have savedExamData, prioritize it over localStorage
    if (savedExamData && Object.keys(savedExamData).length > 0) {
      console.log(
        "DetailForm - Resetting form with savedExamData:",
        savedExamData
      );

      const formData = {
        examTitle: savedExamData.title || "",
        examType: (savedExamData.examSubtype || savedExamData.examCategory || assessmentType || "final") as
          | "final"
          | "midterm"
          | "quiz"
          | "assignment"
          | "practical"
          | "project"
          | "homework"
          | "pre_assessment"
          | "post_assessment",
        noOfAttempt: savedExamData.maxAttempts?.toString() || "",
        course: savedExamData.courseId || "",
        passingScore: savedExamData.passingScore?.toString() || "",
        examScore:
          (savedExamData.examScore || savedExamData.totalMarks)?.toString() ||
          "",
        examInstructions: savedExamData.instructions || "",
        duration: savedExamData.duration?.toString() || "",
        date: savedExamData.examDate
          ? new Date(savedExamData.examDate)
          : new Date(),
        description: savedExamData.description || "",
      };

      console.log("DetailForm - Form data to reset:", formData);
      form.reset(formData);
    }
  }, [savedExamData, form]);

  // Save form data to localStorage whenever form values change
  React.useEffect(() => {
    const subscription = form.watch((value) => {
      try {
        const localStorageKey = `${examType}-exam-form-data`;
        localStorage.setItem(localStorageKey, JSON.stringify(value));
      } catch (error) {
        console.error("DetailForm - error saving to localStorage:", error);
      }
    });
    return () => subscription.unsubscribe();
  }, [form, examType]);

  // Transform courses data for dropdown
  const courses = React.useMemo(() => {
    console.log("Transforming courses data:", coursesData);

    if (!coursesData) {
      console.log("No courses data available");
      return [];
    }

    if (Array.isArray(coursesData)) {
      console.log("coursesData is an array, length:", coursesData.length);
      return coursesData.map((course: { courseId: string; title: string }) => ({
        value: course.courseId,
        label: course.title,
      }));
    }

    // If it's an object, check if it has a data property
    if (typeof coursesData === "object" && coursesData !== null) {
      console.log("coursesData is an object, keys:", Object.keys(coursesData));

      // Check if it has a data property that might contain the array
      if ("data" in coursesData && Array.isArray((coursesData as any).data)) {
        console.log(
          "Found data property with array, length:",
          (coursesData as any).data.length
        );
        return (coursesData as any).data.map(
          (course: { courseId: string; title: string }) => ({
            value: course.courseId,
            label: course.title,
          })
        );
      }

      // If it's directly an array-like object, try to convert it
      if (
        "length" in coursesData &&
        typeof (coursesData as any).length === "number"
      ) {
        console.log("Object has length property, trying to convert to array");
        const arrayData = Array.from(coursesData as any);
        return arrayData.map((course: any) => ({
          value: course.courseId,
          label: course.title,
        }));
      }
    }

    console.log("Could not transform courses data, returning empty array");
    return [];
  }, [coursesData]);
  
  // Watch course field for organization validation
  const selectedCourseId = form.watch("course");
  
  // Fetch course details for organization validation
  const { course: selectedCourse, loading: isLoadingCourse } = useCourseById(selectedCourseId || "");
  
  // Automatically sync organization to match course's organization (silently, no errors)
  React.useEffect(() => {
    // Skip if course is loading or we don't have course data
    if (isLoadingCourse || !selectedCourseId || !selectedCourse?.organizationId) {
      return;
    }
    
    // Always sync organization to match course's organization (silently)
    if (isSuperAdmin) {
      if (selectedOrganizationId !== selectedCourse.organizationId) {
        setSelectedOrganizationId(selectedCourse.organizationId);
      }
    }
  }, [selectedCourseId, selectedCourse?.organizationId, selectedOrganizationId, isSuperAdmin, isLoadingCourse]);

  const handleSubmit = (data: any) => {
    console.log("DetailForm handleSubmit called", {
      data,
      isLoading,
      onSubmit: !!onSubmit,
    });
    
    // Ensure organization matches course's organization (silently sync if needed)
    if (selectedCourseId && selectedCourse?.organizationId && isSuperAdmin) {
      // Use course's organization if there's a mismatch (shouldn't happen, but ensure it)
      const orgId = selectedOrganizationId === selectedCourse.organizationId 
        ? selectedOrganizationId 
        : selectedCourse.organizationId;
      
      // Include organizationId in data only for super admin
      const submitData = {
        ...data,
        ...(orgId && { organizationId: orgId }),
      };
      
      if (onSubmit && !isLoading) {
        console.log("Calling onSubmit with data:", submitData);
        onSubmit(submitData);
      } else {
        console.log("Form data:", submitData);
        console.log("onSubmit available:", !!onSubmit);
        console.log("isLoading:", isLoading);
      }
    } else {
      // Include organizationId in data only for super admin
      const submitData = {
        ...data,
        ...(isSuperAdmin && selectedOrganizationId && { organizationId: selectedOrganizationId }),
      };
      
      if (onSubmit && !isLoading) {
        console.log("Calling onSubmit with data:", submitData);
        onSubmit(submitData);
      } else {
        console.log("Form data:", submitData);
        console.log("onSubmit available:", !!onSubmit);
        console.log("isLoading:", isLoading);
      }
    }
  };

  const handleSubmitError = (errors: any) => {
    console.error("Form validation errors:", errors);
    // Log all validation errors to help debug
    Object.keys(errors).forEach((key) => {
      if (errors[key]) {
        console.error(`Field ${key} has error:`, errors[key]);
      }
    });
  };

  const submitHandler = onSubmit || handleSubmit;

  // Expose submit method via ref
  React.useImperativeHandle(formRef, () => ({
    submit: () => {
      // Trigger validation and show errors if any
      form.handleSubmit(submitHandler, handleSubmitError)();
    },
  }));

  return (
    <div className="space-y-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(submitHandler)} className="space-y-6">
          {/* First Row: Assessment Title, Assessment Type, Course, Organization (if super admin) */}
          <div className={`grid gap-4 grid-cols-1 md:grid-cols-2 ${isSuperAdmin ? 'lg:grid-cols-4' : 'lg:grid-cols-3'}`}>
            <div>
              <FormField
                control={form.control as any}
                name="examTitle"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">
                      {assessmentType ? "Assessment Title" : "Exam Title"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder={
                          assessmentType
                            ? "Enter Title"
                            : "e.g. CS101 Final Exam"
                        }
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {!assessmentType && !allowAssessmentTypeSelection && (
              <div>
                <FormField
                  control={form.control as any}
                  name="examType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Exam Type</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Exam Type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {examTypes.map((type) => (
                            <SelectItem key={type.value} value={type.value}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            {(assessmentType || allowAssessmentTypeSelection) && (
              <div>
                <FormField
                  control={form.control as any}
                  name="examType"
                  render={({ field }) => {
                    // Set the field value to the assessment type if provided, or default to pre_assessment when allowAssessmentTypeSelection is true
                    React.useEffect(() => {
                      if (assessmentType) {
                        field.onChange(assessmentType);
                      } else if (allowAssessmentTypeSelection && !field.value) {
                        field.onChange("pre_assessment");
                      }
                    }, [assessmentType, allowAssessmentTypeSelection, field]);

                    // Handle assessment type change when user selects from dropdown
                    const handleValueChange = (value: string) => {
                      field.onChange(value);
                      if (onAssessmentTypeChange && (value === "pre_assessment" || value === "post_assessment")) {
                        onAssessmentTypeChange(value as "pre_assessment" | "post_assessment");
                      }
                    };

                    // If allowAssessmentTypeSelection is true, show enabled dropdown
                    if (allowAssessmentTypeSelection) {
                      return (
                        <FormItem>
                          <FormLabel className="text-xs">
                            Assessment Type
                          </FormLabel>
                          <Select
                            value={field.value || ""}
                            onValueChange={handleValueChange}
                          >
                            <FormControl>
                              <SelectTrigger className="w-full">
                                <SelectValue placeholder="Select assessment type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="pre_assessment">
                                Pre Assessment
                              </SelectItem>
                              <SelectItem value="post_assessment">
                                Post Assessment
                              </SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      );
                    }

                    // Otherwise, show disabled input (existing behavior)
                    return (
                      <FormItem>
                        <FormLabel className="text-xs">
                          Assessment Type
                        </FormLabel>
                        <FormControl>
                          <Input
                            value={
                              assessmentType === "pre_assessment"
                                ? "Pre-Assessment"
                                : "Post-Assessment"
                            }
                            disabled
                            className="bg-gray-100 text-gray-600 cursor-not-allowed"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>
            )}

            <div>
              <FormField
                control={form.control as any}
                name="course"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-xs">Course</FormLabel>
                    {isLoadingCourses ? (
                      <Skeleton className="h-10 w-full" />
                    ) : coursesError ? (
                      <div className="text-sm text-red-500">
                        Failed to load courses. Please try again.
                      </div>
                    ) : (
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={disableCourseChange}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select Course" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {courses.length === 0 ? (
                            <SelectItem value="no-courses" disabled>
                              No courses available
                            </SelectItem>
                          ) : (
                            courses.map(
                              (course: { value: string; label: string }) => (
                                <SelectItem
                                  key={course.value}
                                  value={course.value}
                                >
                                  {course.label}
                                </SelectItem>
                              )
                            )
                          )}
                        </SelectContent>
                      </Select>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Organization Selection - Only for Super Admin */}
            {isSuperAdmin && (
              <div>
                <FormField
                  control={form.control as any}
                  name="organizationId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">Organization</FormLabel>
                      <Select
                        value={selectedOrganizationId}
                        onValueChange={(value) => {
                          // If course is selected, only allow selecting the course's organization
                          if (selectedCourseId && selectedCourse?.organizationId && value !== selectedCourse.organizationId) {
                            // Silently reset to course's organization (no error toast)
                            setSelectedOrganizationId(selectedCourse.organizationId);
                            field.onChange(selectedCourse.organizationId);
                          } else {
                            setSelectedOrganizationId(value);
                            field.onChange(value);
                          }
                        }}
                        disabled={organizationsLoading || isLoadingCourse}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder={organizationsLoading ? "Loading organizations..." : "Select Organization"} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {organizationsLoading ? (
                            <SelectItem value="loading" disabled>
                              Loading organizations...
                            </SelectItem>
                          ) : !organizationsList || organizationsList.length === 0 ? (
                            <SelectItem value="no-orgs" disabled>
                              No organizations available
                            </SelectItem>
                          ) : (
                            organizationsList
                              .filter((org) => {
                                // If course is selected, only show course's organization
                                if (selectedCourseId && selectedCourse?.organizationId) {
                                  return org.organizationId === selectedCourse.organizationId;
                                }
                                return true;
                              })
                              .map((org) => (
                                <SelectItem key={org.organizationId} value={org.organizationId}>
                                  {org.name}
                                </SelectItem>
                              ))
                          )}
                        </SelectContent>
                      </Select>
                      {selectedCourseId && selectedCourse?.organizationId && (
                        <p className="text-xs text-gray-500 mt-1">
                          Organization must match the selected course's organization
                        </p>
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>

          {/* Second Row: Duration and Exam Instructions (for assessments) */}
          {(assessmentType || allowAssessmentTypeSelection) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
              <div className="space-y-4">
                <div>
                  <FormField
                    control={form.control as any}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">
                          Estimated Time to Complete
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="30"
                            placeholder="Enter time"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    control={form.control as any}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">
                          Assessment Description
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter Assessment Description"
                            className="resize-y min-h-[40px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <div>
                <FormField
                  control={form.control as any}
                  name="examInstructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-xs">
                        Assessment Instructions
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter Assessment Instructions"
                          className="resize-y min-h-[40px]"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}

          {/* Additional fields for regular exams only */}
          {!assessmentType && !allowAssessmentTypeSelection && (
            <>
              {/* Second Row: Duration, Exam Score, Passing Score */}
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <FormField
                    control={form.control as any}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">
                          Duration (minimum 30 minutes)
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="30"
                            placeholder="Enter Duration in minutes (minimum 30)"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    control={form.control as any}
                    name="examScore"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Exam Score</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="50"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    control={form.control as any}
                    name="passingScore"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">
                          Passing Score (%)
                        </FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="0"
                            max="100"
                            placeholder="Enter Passing Score (%)"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Third Row: Date, No of Attempt */}
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                <div>
                  <FormField
                    control={form.control as any}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">Date</FormLabel>
                        <FormControl>
                          <DatePicker
                            date={field.value}
                            onDateChange={field.onChange}
                            placeholder="Enter Exam"
                            minDate={new Date()} // Disable past dates
                            disableWeekends={true} // Disable weekends (Saturday & Sunday)
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    control={form.control as any}
                    name="noOfAttempt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">No of Attempt</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            placeholder="Enter No of Attempt"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Exam Instructions and Description - Last Fields */}
              <div className="grid gap-4 grid-cols-1 md:grid-cols-2">
                <div>
                  <FormField
                    control={form.control as any}
                    name="examInstructions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">
                          Exam Instructions
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter Exam Instructions"
                            className="resize-y min-h-[40px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div>
                  <FormField
                    control={form.control as any}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-xs">
                          Description
                        </FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Enter Description"
                            className="resize-y min-h-[40px]"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </>
          )}
        </form>
      </Form>
    </div>
  );
}
