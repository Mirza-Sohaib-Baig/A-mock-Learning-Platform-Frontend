"use client";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { Check, Pencil, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { usePermission } from "@/hooks/use-permission";

export function Bio() {
  const [isEditing, setIsEditing] = useState(false);
  const [editingText, setEditingText] = useState("");

  const { data: profile, isLoading, error } = useProfile();
  const updateProfile = useUpdateProfile();
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  const bioText = profile?.bio || "No bio added yet.";

  useEffect(() => {
    if (profile?.bio) {
      setEditingText(profile.bio);
    }
  }, [profile?.bio]);

  const handleEdit = () => {
    setEditingText(bioText);
    setIsEditing(true);
  };

  const handleSave = async () => {
    try {
      await updateProfile.mutateAsync({ bio: editingText });
      setIsEditing(false);
      toast.success("Bio updated successfully!");
    } catch (error) {
      toast.error("Failed to update bio. Please try again.");
    }
  };

  const handleCancel = () => {
    setEditingText(bioText);
    setIsEditing(false);
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-black dark:text-white">
            Bio
          </h3>
        </div>
        <div className="border border-input rounded-lg bg-card p-5">
          <div className="animate-pulse">
            <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
            <div className="h-4 bg-muted rounded w-1/2"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-black dark:text-white">
            Bio
          </h3>
        </div>
        <div className="border border-input rounded-lg bg-card p-5">
          <p className="text-sm text-red-500">
            Failed to load bio. Please refresh the page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Bio
        </h3>
        {!isEditing && canEdit ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEdit}
            disabled={updateProfile.isPending}
          >
            <Pencil className="size-3" />
            Edit
          </Button>
        ) : isEditing ? (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-green-600 gap-1"
              onClick={handleSave}
              disabled={updateProfile.isPending}
            >
              <Check className="size-3" />
              {updateProfile.isPending ? "Saving..." : "Save"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600 gap-1"
              onClick={handleCancel}
              disabled={updateProfile.isPending}
            >
              <X className="size-3" />
              Cancel
            </Button>
          </div>
        ) : null}
      </div>

      {/* Bio Content */}
      <div className="border border-input rounded-lg bg-card p-5">
        {!isEditing ? (
          <p className="text-sm text-muted-foreground">
            {bioText === "No bio added yet." ? (
              <span className="text-muted-foreground italic">{bioText}</span>
            ) : (
              bioText
            )}
          </p>
        ) : (
          <Textarea
            value={editingText}
            onChange={(e) => setEditingText(e.target.value)}
            className="text-xs text-muted-foreground resize-none focus-visible:ring-0 focus-visible:ring-offset-0 border-0 p-0 dark:bg-transparent"
            placeholder="Tell us about yourself..."
            disabled={updateProfile.isPending}
          />
        )}
      </div>
    </div>
  );
}
