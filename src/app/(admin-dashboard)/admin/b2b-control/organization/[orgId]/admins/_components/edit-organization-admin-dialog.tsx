"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  ApiOrganizationAdmin,
  organizationAdminsApi,
} from "@/services/organization-admins-api";
import { useState } from "react";
import { toast } from "sonner";
import { OrganizationAdminForm } from "./organization-admin-form";

interface EditOrganizationAdminDialogProps {
  admin: ApiOrganizationAdmin;
  onAdminUpdated?: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditOrganizationAdminDialog({
  admin,
  onAdminUpdated,
  open,
  onOpenChange,
}: EditOrganizationAdminDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // Clean up empty strings to undefined
      const cleanedData = {
        role: data.role,
        isAdmin: data.isAdmin,
        status: data.status || "active",
      };

      console.log("Updating organization admin with data:", cleanedData);
      const result = await organizationAdminsApi.updateOrganizationAdmin(
        admin.userId,
        admin.organizationId,
        cleanedData
      );
      console.log("Organization admin updated successfully:", result);

      toast.success("Organization admin updated successfully!");
      onOpenChange(false);
      onAdminUpdated?.();
    } catch (error: any) {
      console.error("Failed to update organization admin:", error);
      toast.error(
        error.response?.data?.message || "Failed to update organization admin"
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <OrganizationAdminForm
          admin={admin}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          submitButtonText="Update Admin"
          title="Edit Organization Admin"
          description="Update the organization admin information below."
        />
      </DialogContent>
    </Dialog>
  );
}
