"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { organizationsApi } from "@/services/organizations-api";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { OrganizationForm } from "./organization-form";

interface CreateOrganizationDialogProps {
  onOrganizationCreated?: () => void;
}

export function CreateOrganizationDialog({
  onOrganizationCreated,
}: CreateOrganizationDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // Validate files are present
      if (!data.logo || !data.logoWithName) {
        toast.error("Both logo files are required");
        setIsSubmitting(false);
        return;
      }

      // Clean up empty strings to undefined and prepare data
      const cleanedData = {
        name: data.name,
        email: data.email || undefined,
        address: data.address || undefined,
        phoneNumber: data.phoneNumber || undefined,
        website: data.website || undefined,
        description: data.description || undefined,
        logo: data.logo as File,
        logoWithName: data.logoWithName as File,
      };

      console.log("Creating organization with data:", cleanedData);
      const result = await organizationsApi.createOrganization(cleanedData);
      console.log("Organization created successfully:", result);

      toast.success("Organization created successfully!");
      setOpen(false);
      onOrganizationCreated?.();
    } catch (error: any) {
      console.error("Failed to create organization:", error);
      const errorMessage = error.response?.data?.message || error.message || "Failed to create organization";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white text-xs font-medium h-8 px-6">
          <Plus className="h-4 w-4 mr-2" />
          Add Organization
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Organization</DialogTitle>
        </DialogHeader>
        <OrganizationForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          submitButtonText="Create Organization"
          title="Create New Organization"
          description="Add a new organization to the B2B system. Fill in the required information below."
        />
      </DialogContent>
    </Dialog>
  );
}
