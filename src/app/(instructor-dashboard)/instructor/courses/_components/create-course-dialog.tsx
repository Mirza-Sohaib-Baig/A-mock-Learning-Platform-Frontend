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
import { useCreateCourse } from "@/hooks/use-instructor-courses";
import { useUser } from "@/hooks/use-user";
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

  const handleCancel = () => {
    setTitle("");
    setDescription("");
    onOpenChange(false);
  };

  const handleProceed = async () => {
    if (!title.trim()) return;

    // Ensure user is available
    if (!user?.userId) {
      console.error("User not available");
      return;
    }

    // Get the user's organization ID from userOrganizations
    const organizationId = user.userOrganizations?.[0]?.organizationId;
    if (!organizationId) {
      console.error("User organization not found");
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
        instructorId: user.userId, // Automatically assign course to the instructor
        organizationId: organizationId, // Add organization ID to payload
      });

      onOpenChange(false);

      // Navigate directly to content generator with the course ID
      const courseId = response.data.courseId;
      router.push(
        `/instructor/courses/content-generator?courseId=${courseId}&title=${encodeURIComponent(title.trim())}&description=${encodeURIComponent(description.trim())}`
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
            disabled={!title.trim() || createCourseMutation.isPending}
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
