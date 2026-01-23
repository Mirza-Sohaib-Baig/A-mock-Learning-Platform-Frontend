"use client";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import {
  ApiOrganization,
  organizationsApi,
} from "@/services/organizations-api";
import { useState } from "react";
import { toast } from "sonner";
import { OrganizationForm } from "./organization-form";

interface EditOrganizationDialogProps {
  organization: ApiOrganization;
  onOrganizationUpdated?: () => void;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EditOrganizationDialog({
  organization,
  onOrganizationUpdated,
  open,
  onOpenChange,
}: EditOrganizationDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // Clean up empty strings to undefined
      const cleanedData: any = {
        name: data.name,
        email: data.email,
        address: data.address || undefined,
        phoneNumber: data.phoneNumber || undefined,
        website: data.website || undefined,
        description: data.description || undefined,
      };

      // Add logo files if provided
      if (data.logo) {
        cleanedData.logo = data.logo;
      }
      if (data.logoWithName) {
        cleanedData.logoWithName = data.logoWithName;
      }

      // Add remove flags if provided
      if (data.removeLogo) {
        cleanedData.removeLogo = data.removeLogo;
      }
      if (data.removeLogoWithName) {
        cleanedData.removeLogoWithName = data.removeLogoWithName;
      }

      console.log("Updating organization with data:", cleanedData);
      const result = await organizationsApi.updateOrganization(
        organization.organizationId,
        cleanedData
      );
      console.log("Organization updated successfully:", result);

      toast.success("Organization updated successfully!");
      onOpenChange(false);
      onOrganizationUpdated?.();
    } catch (error: any) {
      console.error("Failed to update organization:", error);
      toast.error(
        error.response?.data?.message || "Failed to update organization"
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
      <DialogContent className="sm:max-w-[700px] max-h-[90vh] overflow-y-auto">
        <OrganizationForm
          organization={organization}
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          submitButtonText="Update Organization"
          title="Edit Organization"
          description="Update the organization information below."
        />
      </DialogContent>
    </Dialog>
  );
}
