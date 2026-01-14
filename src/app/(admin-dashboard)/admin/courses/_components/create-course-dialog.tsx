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
import { useCreateCourse } from "@/hooks/use-courses";
import { useUser } from "@/hooks/use-user";
import { isSuperadminRole } from "@/lib/role-utils";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

interface CreateCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated?: () => void;
}

export function CreateCourseDialog({
  open,
  onOpenChange,
  onCreated,
}: CreateCourseDialogProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const router = useRouter();
  const createCourseMutation = useCreateCourse();
  const user = useUser((state) => state.user);
  const isSuperAdmin = user ? isSuperadminRole(user.roles) : false;
  
  // Fetch organizations only if user is super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isSuperAdmin);
  const [selectedOrganizationId, setSelectedOrganizationId] = useState<string>("");

  const handleCancel = () => {
    setTitle("");
    setDescription("");
    onOpenChange(false);
  };

  const handleProceed = async () => {
    if (!title.trim()) return;
    
    // Validate organization selection if dropdown is visible (super admin)
    if (isSuperAdmin && !selectedOrganizationId) {
      return;
    }

    // Create simple initial manifest
    // TODO: Replace with empty manifest
    const initialManifest = {
      title: title.trim(),
      modules: [],
    };

    try {
      const response = await createCourseMutation.mutateAsync({
        title: title.trim(),
        description: description.trim(),
        manifest: initialManifest,
        // Include organizationId if super admin selected one
        ...(isSuperAdmin && selectedOrganizationId && { organizationId: selectedOrganizationId }),
      });

      onOpenChange(false);

      // Navigate directly to course using course ID
      const courseId = response.data.courseId;
      router.push(
        `/admin/courses/content-generator?courseId=${courseId}&title=${title.trim()}&description=${description.trim()}`
      );

      if (onCreated) {
        onCreated();
      }
    } catch (error) {
      console.error("Error creating course:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Course</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Course Title</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter course title"
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter course description"
              rows={4}
            />
          </div>
          
          {/* Organization Selection - Only for Super Admin */}
          {isSuperAdmin && (
            <div className="grid gap-2">
              <Label htmlFor="organization">
                Organization <span className="text-red-500">*</span>
              </Label>
              <Select
                value={selectedOrganizationId}
                onValueChange={setSelectedOrganizationId}
                disabled={organizationsLoading}
                required
              >
                <SelectTrigger>
                  <SelectValue placeholder={organizationsLoading ? "Loading organizations..." : "Select Organization"} />
                </SelectTrigger>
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
                    organizationsList.map((org) => (
                      <SelectItem key={org.organizationId} value={org.organizationId}>
                        {org.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500 dark:text-muted-foreground">
                Select the organization this course will be associated with
              </p>
            </div>
          )}
        </div>
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={handleCancel}
            disabled={createCourseMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleProceed}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
            disabled={
              !title.trim() || 
              createCourseMutation.isPending || 
              (isSuperAdmin && !selectedOrganizationId)
            }
          >
            {createCourseMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating course...
              </>
            ) : (
              "Proceed"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Helper function to generate unique course ID
function generateCourseId(): string {
  return `course_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}
