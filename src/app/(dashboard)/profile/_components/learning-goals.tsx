"use client";

import { LinuxIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  useCreateLearningGoal,
  useDeleteLearningGoal,
  useLearningGoals,
  useUpdateLearningGoal,
} from "@/hooks/use-profile";
import { CreateLearningGoalRequest } from "@/types/profile";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { usePermission } from "@/hooks/use-permission";

export function LearningGoals() {
  const [isAdding, setIsAdding] = useState(false);
  const [editingGoal, setEditingGoal] = useState<string | null>(null);
  const [formData, setFormData] = useState<CreateLearningGoalRequest>({
    title: "",
    description: "",
    progressPercentage: 0,
    targetDate: "",
    sortOrder: 1,
  });

  const { data: learningGoals = [], isLoading, error } = useLearningGoals();
  const createGoal = useCreateLearningGoal();
  const updateGoal = useUpdateLearningGoal();
  const deleteGoal = useDeleteLearningGoal();
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  const handleAddGoal = () => {
    setIsAdding(true);
    setFormData({
      title: "",
      description: "",
      progressPercentage: 0,
      targetDate: "",
      sortOrder: learningGoals.length + 1,
    });
  };

  const handleEditGoal = (goal: any) => {
    setEditingGoal(goal.id);
    setFormData({
      title: goal.title,
      description: goal.description || "",
      progressPercentage: goal.progressPercentage,
      targetDate: goal.targetDate || "",
      sortOrder: goal.sortOrder,
    });
  };

  const handleSave = async () => {
    try {
      if (editingGoal) {
        await updateGoal.mutateAsync({ goalId: editingGoal, data: formData });
        toast.success("Learning goal updated successfully!");
        setEditingGoal(null);
      } else {
        await createGoal.mutateAsync(formData);
        toast.success("Learning goal added successfully!");
        setIsAdding(false);
      }
      setFormData({
        title: "",
        description: "",
        progressPercentage: 0,
        targetDate: "",
        sortOrder: 1,
      });
    } catch (error) {
      toast.error("Failed to save learning goal. Please try again.");
    }
  };

  const handleCancel = () => {
    setIsAdding(false);
    setEditingGoal(null);
    setFormData({
      title: "",
      description: "",
      progressPercentage: 0,
      targetDate: "",
      sortOrder: 1,
    });
  };

  const handleDeleteGoal = async (goalId: string) => {
    try {
      await deleteGoal.mutateAsync(goalId);
      toast.success("Learning goal deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete learning goal. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Learning Goals
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="border border-[#E4E4E4] dark:border-gray-700 rounded-[10px] bg-gradient-faded dark:bg-gray-800 p-5 animate-pulse"
            >
              <div className="w-10 h-10 bg-muted rounded-[5px] mb-4"></div>
              <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
              <div className="h-3 bg-muted rounded w-1/2 mb-4"></div>
              <div className="h-2 bg-muted rounded w-full mb-3"></div>
              <div className="h-3 bg-muted rounded w-1/3"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Learning Goals
        </h3>
        <div className="border border-input rounded-lg bg-card p-5">
          <p className="text-sm text-red-500">
            Failed to load learning goals. Please refresh the page.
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
          Learning Goals
        </h3>
        {!isAdding && !editingGoal && canEdit && (
          <Button variant="ghost" size="sm" onClick={handleAddGoal}>
            <Plus className="size-3" />
            Add Goal
          </Button>
        )}
      </div>

      {/* Course Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {/* Existing Learning Goals */}
        {learningGoals.map((goal) => (
          <div
            key={goal.id}
            className="relative border border-[#E4E4E4] dark:border-gray-700 rounded-[10px] bg-gradient-faded dark:bg-gray-800 p-5"
          >
            {/* Course Icon */}
            <div className="w-10 h-10 bg-white dark:bg-gray-700 rounded-[5px] mb-4 flex items-center justify-center">
              <LinuxIcon className="w-6 h-6" />
            </div>

            {/* Course Title and Category */}
            <div className="mb-3">
              <h4 className="text-xs font-semibold text-black dark:text-white mb-1 leading-[14px]">
                {goal.title}
              </h4>
              <p className="text-xs font-medium text-[#989898] dark:text-gray-400">
                {goal.description || "No description"}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="relative w-full h-2 bg-white rounded-full mb-4 overflow-hidden">
              <div
                className="h-full bg-gradient rounded-full transition-all"
                style={{ width: `${goal.progressPercentage}%` }}
              />
            </div>

            {/* Course Stats */}
            <div className="flex justify-between items-center text-[11px] font-medium text-[#989898] dark:text-gray-400 mb-3">
              <span>{goal.progressPercentage}% Complete</span>
              {goal.targetDate && (
                <span>
                  Target: {new Date(goal.targetDate).toLocaleDateString()}
                </span>
              )}
            </div>

            {/* Status */}
            <div className="absolute bottom-5 right-5">
              <span
                className={`text-[11px] font-medium ${
                  goal.progressPercentage === 100
                    ? "text-black"
                    : "text-gradient"
                }`}
              >
                {goal.progressPercentage === 100 ? "Done" : "In Progress"}
              </span>
            </div>

            {/* Action Buttons */}
            {canEdit && (
              <div className="absolute top-3 right-3 flex gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0"
                  onClick={() => handleEditGoal(goal)}
                >
                  <Pencil className="size-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 w-6 p-0 text-red-500"
                  onClick={() => handleDeleteGoal(goal.id)}
                >
                  <Trash2 className="size-3" />
                </Button>
              </div>
            )}
          </div>
        ))}

        {/* Add New Goal Form */}
        {(isAdding || editingGoal) && (
          <div className="border border-[#E4E4E4] dark:border-gray-700 rounded-[10px] bg-gradient-faded dark:bg-gray-800 p-5">
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Goal title"
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
                className="w-full p-2 text-xs border rounded bg-white dark:bg-gray-700"
              />
              <textarea
                placeholder="Description (optional)"
                value={formData.description}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                className="w-full p-2 text-xs border rounded bg-white dark:bg-gray-700 resize-none"
                rows={2}
              />
              <div className="flex gap-2">
                <input
                  type="number"
                  placeholder="Progress %"
                  value={formData.progressPercentage}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      progressPercentage: parseInt(e.target.value) || 0,
                    }))
                  }
                  className="flex-1 p-2 text-xs border rounded bg-white dark:bg-gray-700"
                  min="0"
                  max="100"
                />
                <input
                  type="date"
                  value={formData.targetDate}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      targetDate: e.target.value,
                    }))
                  }
                  className="flex-1 p-2 text-xs border rounded bg-white dark:bg-gray-700"
                />
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  onClick={handleSave}
                  disabled={
                    !formData.title ||
                    createGoal.isPending ||
                    updateGoal.isPending
                  }
                  className="flex-1"
                >
                  {createGoal.isPending || updateGoal.isPending
                    ? "Saving..."
                    : "Save"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleCancel}
                  className="flex-1"
                >
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )}

        {/* Add Goal Button */}
        {!isAdding && !editingGoal && canEdit && (
          <Button
            variant="outline"
            className="border-2 border-dashed border-input bg-card p-6 h-auto flex-col gap-2 hover:bg-accent"
            onClick={handleAddGoal}
          >
            <Plus className="size-5 text-primary" />
            <span className="text-xs font-semibold">Add Learning Goal</span>
          </Button>
        )}
      </div>

      {/* Show message when no learning goals */}
      {learningGoals.length === 0 && !isAdding && (
        <div className="text-center py-8">
          <p className="text-sm text-muted-foreground mb-3">
            No learning goals set yet.
          </p>
          {canEdit && (
            <Button variant="outline" size="sm" onClick={handleAddGoal}>
              <Plus className="size-3 mr-2" />
              Set Your First Goal
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
