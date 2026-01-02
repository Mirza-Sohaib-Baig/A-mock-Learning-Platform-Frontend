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
import { useLearners, useCoaches, useCoursesForCases, useFlagTypes } from "@/hooks/use-case-data";
import { useAuth } from "@/hooks/use-auth";
import { isSuperadminFromWhoami } from "@/lib/whoami-permissions";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { Loader2 } from "lucide-react";
import React, { useEffect } from "react";

const caseFormSchema = z.object({
  organizationId: z.string().optional(),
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
  isSuperAdmin?: boolean;
  selectedOrganizationId?: string;
  setSelectedOrganizationId?: (id: string) => void;
}

export function CaseForm({ 
  onSubmit, 
  isLoading = false, 
  initialData, 
  onCancel,
  isSuperAdmin: propIsSuperAdmin,
  selectedOrganizationId: propSelectedOrganizationId,
  setSelectedOrganizationId: propSetSelectedOrganizationId,
}: CaseFormProps) {
  const { whoamiUser } = useAuth();
  const isSuperAdmin = propIsSuperAdmin ?? isSuperadminFromWhoami(whoamiUser);
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isSuperAdmin);

  const form = useForm<CaseFormData>({
    resolver: zodResolver(caseFormSchema),
    defaultValues: {
      organizationId: initialData?.organizationId || "",
      learnerId: initialData?.learnerId || "",
      courseId: initialData?.courseId || "",
      flagType: initialData?.flagType || "",
      assignToId: initialData?.assignToId || "",
      description: initialData?.description || "",
    },
  });

  // Watch organizationId to conditionally fetch data and disable fields
  const formOrganizationId = form.watch("organizationId");
  const selectedOrganizationId = formOrganizationId;
  
  // Sync prop with form value when form value changes
  useEffect(() => {
    if (propSetSelectedOrganizationId && formOrganizationId) {
      propSetSelectedOrganizationId(formOrganizationId);
    }
  }, [formOrganizationId, propSetSelectedOrganizationId]);
  
  // For superadmin: only fetch when organization is selected, otherwise disable fields
  // For other roles: fetch normally without organizationId
  const shouldFetchData = isSuperAdmin ? !!selectedOrganizationId : true;
  const areFieldsDisabled = isSuperAdmin && !selectedOrganizationId;

  const { data: learners = [], isLoading: isLoadingLearners } = useLearners(
    isSuperAdmin && selectedOrganizationId ? selectedOrganizationId : undefined
  );
  const { data: coaches = [], isLoading: isLoadingCoaches } = useCoaches(
    isSuperAdmin && selectedOrganizationId ? selectedOrganizationId : undefined
  );
  const { data: courses = [], isLoading: isLoadingCourses } = useCoursesForCases(
    isSuperAdmin && selectedOrganizationId ? selectedOrganizationId : undefined
  );
  const { data: flagTypes = [], isLoading: isLoadingFlagTypes } = useFlagTypes();
  
  // Reset form when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      // Extract flagType value - handle both string and object formats
      let flagTypeValue = initialData.flagType || "";
      if (typeof flagTypeValue === 'object' && flagTypeValue !== null) {
        flagTypeValue = (flagTypeValue as any).flagTypeId || (flagTypeValue as any).id || (flagTypeValue as any).name || "";
      }
      
      // First, set the flagType as-is from initialData
      // The mapping useEffect will handle converting it to flagTypeId if needed
      form.reset({
        organizationId: initialData.organizationId || "",
        learnerId: initialData.learnerId || "",
        courseId: initialData.courseId || "",
        flagType: flagTypeValue,
        assignToId: initialData.assignToId || "",
        description: initialData.description || "",
      });
      if (propSetSelectedOrganizationId && initialData.organizationId) {
        propSetSelectedOrganizationId(initialData.organizationId);
      }
    }
  }, [initialData, form, propSetSelectedOrganizationId]);
  
  // Override data to empty arrays when fields should be disabled (for superadmin)
  const effectiveLearners = areFieldsDisabled ? [] : learners;
  const effectiveCoaches = areFieldsDisabled ? [] : coaches;
  const effectiveCourses = areFieldsDisabled ? [] : courses;

  // Transform data for dropdowns
  const learnerOptions = effectiveLearners.map((learner: any) => ({
    value: learner.userId || learner.id,
    label: learner.fullName || learner.name || learner.username || learner.email,
  }));

  const coachOptions = effectiveCoaches.map((coach: any) => ({
    value: coach.userId || coach.id,
    label: coach.fullName || coach.name || coach.username || coach.email,
  }));

  const courseOptions = effectiveCourses.map((course: any) => ({
    value: course.courseId || course.id,
    label: course.title || course.name,
  }));

  // Reset form fields when organization changes (for superadmin in create mode only)
  // In edit mode, don't reset fields when organization is already set from initialData
  const prevOrganizationIdRef = React.useRef<string>("");
  useEffect(() => {
    if (isSuperAdmin && selectedOrganizationId && !initialData?.organizationId) {
      // Only reset if organization changed and we're in create mode
      if (prevOrganizationIdRef.current !== selectedOrganizationId && prevOrganizationIdRef.current !== "") {
        form.setValue("learnerId", "");
        form.setValue("courseId", "");
        form.setValue("assignToId", "");
      }
      prevOrganizationIdRef.current = selectedOrganizationId;
    }
  }, [selectedOrganizationId, isSuperAdmin, form, initialData]);

  // Map flagType to flagTypeId when loading existing cases
  // This handles: UUID format (flagTypeId), name format (old format), and object format (with id and name)
  useEffect(() => {
    if (flagTypes.length > 0 && initialData?.flagType && !isLoadingFlagTypes) {
      const flagTypeValue = initialData.flagType;
      const currentFormValue = form.getValues("flagType");
      
      // Check if the value from API is a UUID (flagTypeId format)
      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(flagTypeValue);
      
      let targetFlagTypeId: string | null = null;
      
      if (isUUID) {
        // If it's already a UUID, verify it exists in flagTypes
        const flagType = flagTypes.find((ft: any) => ft.flagTypeId === flagTypeValue);
        if (flagType) {
          targetFlagTypeId = flagTypeValue;
        }
      } else {
        // If it's a name (old format), find the corresponding flagTypeId
        // Try matching by name, label, or flagTypeId
        const flagType = flagTypes.find((ft: any) => 
          ft.name === flagTypeValue || 
          ft.label === flagTypeValue ||
          ft.flagTypeId === flagTypeValue ||
          ft.name?.toLowerCase() === flagTypeValue?.toLowerCase() ||
          ft.label?.toLowerCase() === flagTypeValue?.toLowerCase()
        );
        if (flagType && flagType.flagTypeId) {
          targetFlagTypeId = flagType.flagTypeId;
        }
      }
      
      // Set the flagType if we found a valid one and it's different from current value
      if (targetFlagTypeId && currentFormValue !== targetFlagTypeId) {
        form.setValue("flagType", targetFlagTypeId, { shouldValidate: false, shouldDirty: false });
      }
    }
  }, [flagTypes, initialData, form, isLoadingFlagTypes]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Organization Selection - Only for Super Admin */}
        {isSuperAdmin && (
          <FormField
            control={form.control}
            name="organizationId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Organization</FormLabel>
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    if (propSetSelectedOrganizationId) {
                      propSetSelectedOrganizationId(value);
                    }
                  }}
                  value={field.value}
                  disabled={isLoading || organizationsLoading}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder={organizationsLoading ? "Loading organizations..." : "Select Organization"} />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {organizationsLoading ? (
                      <div className="flex items-center justify-center p-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : !organizationsList || organizationsList.length === 0 ? (
                      <SelectItem value="no-organizations" disabled>
                        No organizations available
                      </SelectItem>
                    ) : (
                      organizationsList.map((org: any) => (
                        <SelectItem key={org.organizationId} value={org.organizationId}>
                          {org.name}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        {/* First Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Learner Name */}
          <FormField
            control={form.control}
            name="learnerId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Learner Name</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoading || isLoadingLearners || areFieldsDisabled}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select Learner" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isLoadingLearners ? (
                      <div className="flex items-center justify-center p-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : learnerOptions.length === 0 ? (
                      <SelectItem value="no-learners" disabled>
                        No learners available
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

          {/* Course */}
          <FormField
            control={form.control}
            name="courseId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Course</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoading || isLoadingCourses || areFieldsDisabled}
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
                  disabled={isLoading || isLoadingFlagTypes || areFieldsDisabled}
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
          {/* Assign To */}
          <FormField
            control={form.control}
            name="assignToId"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Assign To</FormLabel>
                <Select
                  onValueChange={field.onChange}
                  value={field.value}
                  disabled={isLoading || isLoadingCoaches || areFieldsDisabled}
                >
                  <FormControl>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {isLoadingCoaches ? (
                      <div className="flex items-center justify-center p-4">
                        <Loader2 className="h-4 w-4 animate-spin" />
                      </div>
                    ) : coachOptions.length === 0 ? (
                      <SelectItem value="no-coaches" disabled>
                        No coaches available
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
                    disabled={isLoading || areFieldsDisabled}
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

