"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { Check, Pencil, X } from "lucide-react";
import { KeyboardEvent, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { usePermission } from "@/hooks/use-permission";

export function SkillsAndInterests() {
  const [isEditing, setIsEditing] = useState(false);
  const [editingSkills, setEditingSkills] = useState<string[]>([]);
  const [newSkillInput, setNewSkillInput] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: profile, isLoading, error } = useProfile();
  const updateProfile = useUpdateProfile();
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  // Memoize skills to prevent unnecessary re-renders
  const skills = useMemo(() => profile?.skillsAndInterests || [], [profile?.skillsAndInterests]);

  useEffect(() => {
    console.log('Skills changed, updating editingSkills:', skills);
    setEditingSkills([...skills]);
  }, [skills]);

  // Debug effect to track editingSkills changes
  useEffect(() => {
    console.log('EditingSkills state changed:', editingSkills);
  }, [editingSkills]);

  const handleEdit = () => {
    setEditingSkills([...skills]);
    setNewSkillInput("");
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (isSaving) {
      return;
    }

    try {
      setIsSaving(true);
      const skillsToSave = [...editingSkills];
      await updateProfile.mutateAsync({ skillsAndInterests: skillsToSave });
      setIsEditing(false);
      setNewSkillInput("");
      toast.success("Skills updated successfully!");
    } catch (error) {
      toast.error("Failed to update skills. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    setEditingSkills([...skills]);
    setIsEditing(false);
    setNewSkillInput("");
  };

  const handleKeyPress = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && newSkillInput.trim()) {
      e.preventDefault();
      const trimmedSkill = newSkillInput.trim();
      if (!editingSkills.includes(trimmedSkill)) {
        const newSkills = [...editingSkills, trimmedSkill];
        setEditingSkills(newSkills);
      }
      setNewSkillInput("");
    }
  };

  const addSkill = () => {
    const trimmedSkill = newSkillInput.trim();
    if (trimmedSkill && !editingSkills.includes(trimmedSkill)) {
      const newSkills = [...editingSkills, trimmedSkill];
      setEditingSkills(newSkills);
      setNewSkillInput("");
    }
  };

  const removeSkill = (indexToRemove: number) => {
    const newSkills = editingSkills.filter((_, index) => index !== indexToRemove);
    setEditingSkills(newSkills);
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-black dark:text-white">
            Skills & Interest
          </h3>
        </div>
        <div className="border rounded-lg bg-card p-5">
          <div className="animate-pulse">
            <div className="flex flex-wrap gap-2.5">
              <div className="h-6 bg-muted rounded w-20"></div>
              <div className="h-6 bg-muted rounded w-24"></div>
              <div className="h-6 bg-muted rounded w-28"></div>
            </div>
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
            Skills & Interest
          </h3>
        </div>
        <div className="border rounded-lg bg-card p-5">
          <p className="text-sm text-red-500">
            Failed to load skills. Please refresh the page.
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
          Skills & Interest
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
        ) : isEditing && canEdit ? (
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              className="text-green-600"
              onClick={handleSave}
              disabled={updateProfile.isPending || isSaving}
            >
              <Check className="size-3" />
              {updateProfile.isPending || isSaving ? "Saving..." : "Save"}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="text-red-600"
              onClick={handleCancel}
              disabled={updateProfile.isPending}
            >
              <X className="size-3" />
              Cancel
            </Button>
          </div>
        ) : null}
      </div>

      {/* Skills Content */}
      <div className="border rounded-lg bg-card p-5">
        <div className="flex flex-wrap gap-2.5">
          {/* Display Skills */}
          {(isEditing ? editingSkills : skills).map((skill, index) => (
            <Badge
              key={index}
              variant="outline"
              className={`px-2.5 py-1 text-xs font-medium text-muted-foreground border-input bg-tertiary ${
                isEditing
                  ? "hover:bg-red-50 dark:hover:bg-red-900 cursor-pointer"
                  : "hover:bg-gray-50 dark:hover:bg-gray-600"
              }`}
              onClick={isEditing ? () => removeSkill(index) : undefined}
              title={isEditing ? "Click to remove" : undefined}
            >
              {skill}
              {isEditing && <X className="size-3 ml-1 text-red-500" />}
            </Badge>
          ))}

          {/* Input Field for Adding New Skills (only in edit mode) */}
          {isEditing && (
            <div className="flex gap-2 flex-1">
              <Input
                value={newSkillInput}
              onChange={(e) => setNewSkillInput(e.target.value)}
                onKeyDown={handleKeyPress}
                placeholder="Type skill and press Enter..."
                className="flex-1 min-w-40 text-xs border-input bg-tertiary px-2.5 py-1"
                autoFocus
                disabled={updateProfile.isPending || isSaving}
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={addSkill}
                disabled={!newSkillInput.trim() || updateProfile.isPending || isSaving}
                className="text-xs px-2 py-1"
              >
                Add
              </Button>
            </div>
          )}
        </div>

        {/* Instructions for edit mode */}
        {isEditing && (
          <p className="text-xs text-[#999] dark:text-gray-400 mt-3">
            Type a skill and press Enter to add. Click on existing skills to
            remove them.
          </p>
        )}

        {/* Show message when no skills */}
        {!isEditing && skills.length === 0 && (
          <p className="text-xs text-muted-foreground italic mt-3">
            No skills added yet. Click Edit to add your skills and interests.
          </p>
        )}
      </div>
    </div>
  );
}
