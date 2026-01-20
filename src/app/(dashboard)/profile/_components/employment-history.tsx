"use client";

import { Button } from "@/components/ui/button";
import { useDeleteEmployment, useEmploymentHistory } from "@/hooks/use-profile";
import { CirclePlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { AddEmploymentModal } from "./add-employment-modal";
import { usePermission } from "@/hooks/use-permission";

export function EmploymentHistory() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data: employmentHistory, isLoading, error } = useEmploymentHistory();
  const deleteEmployment = useDeleteEmployment();
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  const handleAddEmployment = () => {
    setIsModalOpen(true);
  };

  const handleDeleteEmployment = async (employmentId: string) => {
    try {
      await deleteEmployment.mutateAsync(employmentId);
      toast.success("Employment entry deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete employment entry. Please try again.");
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
    });
  };

  const getDuration = (
    startDate: string,
    endDate?: string,
    isCurrent?: boolean
  ) => {
    const start = new Date(startDate);
    const end = endDate ? new Date(endDate) : new Date();

    if (isCurrent) {
      const months = Math.floor(
        (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.44)
      );
      return `From ${formatDate(startDate)} - Present (${months} Months)`;
    }

    const months = Math.floor(
      (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24 * 30.44)
    );
    return `From ${formatDate(startDate)} - ${
      endDate ? formatDate(endDate) : "Present"
    } (${months} Months)`;
  };

  if (isLoading) {
    return (
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-black dark:text-white">
            Employment History
          </h3>
        </div>
        <div className="border border-input rounded-lg bg-card p-3">
          <div className="animate-pulse">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="border border-input rounded-lg bg-accent p-5 h-32"></div>
              <div className="border border-input rounded-lg bg-accent p-5 h-32"></div>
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
            Employment History
          </h3>
        </div>
        <div className="border border-input rounded-lg bg-card p-3">
          <p className="text-sm text-red-500">
            Failed to load employment history. Please refresh the page.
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
          Employment History
        </h3>
        {canEdit && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleAddEmployment}
            disabled={deleteEmployment.isPending}
          >
            <Pencil className="size-3" />
            Edit
          </Button>
        )}
      </div>

      {/* Employment Content */}
      <div className="border border-input rounded-lg bg-card p-3">
        {/* Employment Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Employment Cards */}
          {employmentHistory?.map((job) => (
            <div
              key={job.id}
              className="border border-input rounded-lg bg-accent p-5 relative"
            >
              <div className="space-y-3">
                <h4 className="text-xs font-semibold text-black dark:text-white leading-[14px]">
                  {job.jobTitle}
                </h4>

                <p className="text-xs font-medium text-[#989898] dark:text-gray-400">
                  {job.employmentType} - {job.workMode}
                </p>

                <div className="text-xs font-medium text-[#989898] dark:text-gray-400 space-y-1">
                  <p>
                    {getDuration(job.startDate, job.endDate, job.isCurrent)}
                  </p>
                  <p>Location: {job.location}</p>
                  <p>Company: {job.companyName}</p>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="hover:bg-background"
                  >
                    See Detail
                  </Button>
                  {canEdit && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-red-600 hover:bg-red-50"
                      onClick={() => handleDeleteEmployment(job.id)}
                      disabled={deleteEmployment.isPending}
                    >
                      <Trash2 className="size-3" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Add Employment History Button - Last item in grid */}
          {canEdit && (
            <Button
              variant="outline"
              className="border-2 border-dashed border-input bg-card p-6 h-auto flex-col gap-2 hover:bg-accent"
              onClick={handleAddEmployment}
              disabled={deleteEmployment.isPending}
            >
              <CirclePlus className="size-5 text-primary" />
              <span className="text-xs font-semibold">
                Add Employment History
              </span>
            </Button>
          )}
        </div>

        {/* Show message when no employment history */}
        {employmentHistory?.length === 0 && (
          <div className="text-center py-8">
            <p className="text-sm text-muted-foreground mb-3">
              No employment history added yet.
            </p>
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleAddEmployment}
                disabled={deleteEmployment.isPending}
              >
                <CirclePlus className="size-3 mr-2" />
                Add Your First Job
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Add Employment Modal */}
      <AddEmploymentModal open={isModalOpen} onOpenChange={setIsModalOpen} />
    </div>
  );
}
