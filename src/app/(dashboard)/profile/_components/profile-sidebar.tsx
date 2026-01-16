"use client";

import { Button } from "@/components/ui/button";
import {
  useCareerObjectives,
  useCreateCareerObjective,
  useDeleteCareerObjective,
  useUpdateCareerObjective,
} from "@/hooks/use-profile";
import { CreateCareerObjectiveRequest } from "@/types/profile";
import {
  Pencil,
  Plus,
  Trash2
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { usePermission } from "@/hooks/use-permission";

export function ProfileSidebar() {
  const [isAddingObjective, setIsAddingObjective] = useState(false);
  const [editingObjective, setEditingObjective] = useState<string | null>(null);
  const [objectiveForm, setObjectiveForm] =
    useState<CreateCareerObjectiveRequest>({
      title: "",
      description: "",
      progressPercentage: 0,
      sortOrder: 1,
    });

  const { data: careerObjectives, isLoading: objectivesLoading } =
    useCareerObjectives();

  const createObjective = useCreateCareerObjective();
  const updateObjective = useUpdateCareerObjective();
  const deleteObjective = useDeleteCareerObjective();
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  const handleAddObjective = () => {
    setIsAddingObjective(true);
    const length = careerObjectives?.length || 0;
    setObjectiveForm({
      title: "",
      description: "",
      progressPercentage: 0,
      sortOrder: length + 1,
    });
  };

  const handleEditObjective = (objective: any) => {
    setEditingObjective(objective.id);
    setObjectiveForm({
      title: objective.title,
      description: objective.description || "",
      progressPercentage: objective.progressPercentage,
      sortOrder: objective.sortOrder,
    });
  };

  const handleSaveObjective = async () => {
    try {
      if (editingObjective) {
        await updateObjective.mutateAsync({
          objectiveId: editingObjective,
          data: objectiveForm,
        });
        toast.success("Career objective updated successfully!");
        setEditingObjective(null);
      } else {
        await createObjective.mutateAsync(objectiveForm);
        toast.success("Career objective added successfully!");
        setIsAddingObjective(false);
      }
      setObjectiveForm({
        title: "",
        description: "",
        progressPercentage: 0,
        sortOrder: 1,
      });
    } catch (error) {
      toast.error("Failed to save career objective. Please try again.");
    }
  };

  const handleCancelObjective = () => {
    setIsAddingObjective(false);
    setEditingObjective(null);
    setObjectiveForm({
      title: "",
      description: "",
      progressPercentage: 0,
      sortOrder: 1,
    });
  };

  const handleDeleteObjective = async (objectiveId: string) => {
    try {
      await deleteObjective.mutateAsync(objectiveId);
      toast.success("Career objective deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete career objective. Please try again.");
    }
  };

  return (
    <div className="p-4 sm:p-5 space-y-5">
      {/* Career Path Objective */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold">Career Path Objective</h3>
          {!isAddingObjective && !editingObjective && canEdit && (
            <Button variant="ghost" size="sm" onClick={handleAddObjective}>
              <Plus className="size-3" />
              Add
            </Button>
          )}
        </div>

        <div className="border border-input rounded-lg bg-card p-2.5 relative">
          {/* Career Path Items */}
          <div className="space-y-8 pt-10">
            {objectivesLoading
              ? // Loading skeleton
                [1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center gap-5">
                    <div className="flex-1 space-y-2">
                      <div className="h-3 bg-muted rounded w-3/4 animate-pulse"></div>
                    </div>
                    <div className="w-24">
                      <div className="h-1.5 bg-muted rounded-full animate-pulse"></div>
                    </div>
                  </div>
                ))
              : careerObjectives?.map((objective) => (
                  <div
                    key={objective.id}
                    className="flex items-center gap-5 relative group"
                  >
                    <div className="flex-1 space-y-2">
                      <h4 className="text-xs font-medium text-card-foreground leading-5">
                        {objective.title}
                      </h4>
                      {objective.description && (
                        <p className="text-xs text-muted-foreground">
                          {objective.description}
                        </p>
                      )}
                    </div>
                    <div className="w-24">
                      <div className="relative w-full h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient rounded-full transition-all"
                          style={{ width: `${objective.progressPercentage}%` }}
                        />
                      </div>
                    </div>

                    {/* Action Buttons */}
                    {canEdit && (
                      <div className="absolute right-0 top-0 opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0"
                          onClick={() => handleEditObjective(objective)}
                        >
                          <Pencil className="size-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-red-500"
                          onClick={() => handleDeleteObjective(objective.id)}
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
          </div>

          {/* Add/Edit Objective Form */}
          {(isAddingObjective || editingObjective) && (
            <div className="mt-4 p-3 border-t border-input">
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Objective title"
                  value={objectiveForm.title}
                  onChange={(e) =>
                    setObjectiveForm((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  className="w-full p-2 text-xs border rounded"
                />
                <textarea
                  placeholder="Description (optional)"
                  value={objectiveForm.description}
                  onChange={(e) =>
                    setObjectiveForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full p-2 text-xs border rounded resize-none"
                  rows={2}
                />
                <div className="flex gap-2">
                  <input
                    type="number"
                    placeholder="Progress %"
                    value={objectiveForm.progressPercentage}
                    onChange={(e) =>
                      setObjectiveForm((prev) => ({
                        ...prev,
                        progressPercentage: parseInt(e.target.value) || 0,
                      }))
                    }
                    className="flex-1 p-2 text-xs border rounded"
                    min="0"
                    max="100"
                  />
                  <input
                    type="number"
                    placeholder="Sort order"
                    value={objectiveForm.sortOrder}
                    onChange={(e) =>
                      setObjectiveForm((prev) => ({
                        ...prev,
                        sortOrder: parseInt(e.target.value) || 1,
                      }))
                    }
                    className="flex-1 p-2 text-xs border rounded"
                    min="1"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={handleSaveObjective}
                    disabled={
                      !objectiveForm.title ||
                      createObjective.isPending ||
                      updateObjective.isPending
                    }
                    className="flex-1"
                  >
                    {createObjective.isPending || updateObjective.isPending
                      ? "Saving..."
                      : "Save"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleCancelObjective}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* Career Path Timeline */}
          <div className="mt-8 px-2.5">
            <div className="relative">
              {/* Timeline Line */}
              <div className="h-px bg-muted-foreground mb-2 mx-7 absolute top-3 left-4 right-4"></div>

              {/* Timeline Points */}
              <div className="flex justify-between items-center px-7 relative">
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-[#0C5FED] rounded-full"></div>
                  <span className="text-xs text-[#666] mt-1">Learner</span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="w-6 h-6 bg-[#F4F6F8] rounded-full border-2 border-black flex items-center justify-center">
                      <svg className="w-3 h-3" viewBox="0 0 22 22" fill="none">
                        <path
                          d="M15.315 7.08385L9.35301 13.0431L6.68551 10.3756C6.34176 10.0318 5.78076 10.0318 5.43701 10.3756C5.09326 10.7193 5.09326 11.2803 5.43701 11.6241L8.72876 14.9158C8.90201 15.0891 9.12751 15.1743 9.35301 15.1743C9.57851 15.1743 9.80401 15.0891 9.97726 14.9158L16.5635 8.33235C16.9073 7.9886 16.9073 7.4276 16.5635 7.08385C16.217 6.73735 15.6588 6.73735 15.315 7.08385Z"
                          fill="black"
                        />
                        <path
                          d="M11 0C4.9335 0 0 4.9335 0 11C0 17.0665 4.9335 22 11 22C17.0665 22 22 17.0665 22 11C22 4.9335 17.0665 0 11 0ZM11 20.2345C5.90975 20.2345 1.7655 16.093 1.7655 11C1.7655 5.907 5.90975 1.7655 11 1.7655C16.0903 1.7655 20.2345 5.907 20.2345 11C20.2345 16.093 16.0903 20.2345 11 20.2345Z"
                          fill="black"
                        />
                      </svg>
                    </div>
                  </div>
                  <span className="text-xs text-[#666] mt-1 text-center">
                    Interns
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-[#D9D9D9] rounded-full"></div>
                  <span className="text-xs text-[#666] mt-1 text-center">
                    Junior
                  </span>
                </div>

                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 bg-[#D9D9D9] rounded-full"></div>
                  <span className="text-xs text-[#666] mt-1 text-center">
                    DevOps
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Career Coaching Center - Temporarily commented out */}
      {/* 
      <div className="bg-[#333] rounded-[10px] p-3 relative">
        <div className="flex gap-3">
          <div className="w-14 h-14 bg-linear-gradient rounded-[10px] flex items-center justify-center">
            <AISparklIcon className="w-8 h-8" />
          </div>
          <div className="flex-1">
            <h4 className="text-sm font-semibold text-white mb-1">
              Career coaching center
            </h4>
            <p className="text-[11px] text-white leading-normal">
              Your AI-powered assistant for smarter career decisions.
            </p>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="w-8 h-8 border-[#E4E4E4] bg-white"
          >
            <ChevronRight className="size-3.5 text-[#989898]" />
          </Button>
        </div>
      </div>
      */}

      {/* Certificates - Temporarily disabled until backend endpoint is ready */}
      {/* 
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Certificate
        </h3>
        <p className="text-xs text-muted-foreground">
          Certificate functionality will be available once the backend endpoint is implemented.
        </p>
      </div>
      */}

      {/* Transcript - Temporarily commented out */}
      {/* 
      <div className="space-y-2">
        <h3 className="text-sm font-semibold text-black dark:text-white">
          Transcript
        </h3>

        <div className="space-y-3">
          <p className="text-xs font-medium text-[#666] leading-[19px]">
            View and share your learning progress.
          </p>

          <div className="flex gap-2">
            <Button className="text-white h-[30px] px-4 text-xs gap-1">
              <Share2 className="w-3 h-3" />
              Share
            </Button>
            <Button variant="outline" className="h-[30px] px-4 text-xs gap-1">
              <Download className="w-3 h-3" />
              Download
            </Button>
          </div>
        </div>
      </div>
      */}
    </div>
  );
}
