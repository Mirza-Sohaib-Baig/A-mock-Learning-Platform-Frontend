"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
      // Clean up empty strings to undefined and send all form fields
      const cleanedData: any = {
        firstName: data.firstName || undefined,
        lastName: data.lastName || undefined,
        email: data.email || undefined,
        username: data.username || undefined,
        role: data.role,
        // admin status depends on selected role (field is not shown in UI)
        isAdmin: String(data.role || "").toLowerCase() === "admin",
        status: data.status || "active",
      };

      // Only include password if it's provided (not empty)
      if (data.password && data.password.trim() !== "") {
        cleanedData.password = data.password;
      }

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
        <DialogHeader>
          <DialogTitle>Edit Organization Admin</DialogTitle>
        </DialogHeader>
        <OrganizationAdminForm
          admin={admin}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          submitButtonText="Update Admin"
          title=""
          description="Update the organization admin information below."
          isEdit={true}
        />
      </DialogContent>
    </Dialog>
  );
}
