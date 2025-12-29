"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { organizationAdminsApi } from "@/services/organization-admins-api";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { OrganizationAdminForm } from "./organization-admin-form";

interface CreateOrganizationAdminDialogProps {
  onAdminCreated?: () => void;
}

export function CreateOrganizationAdminDialog({
  onAdminCreated,
}: CreateOrganizationAdminDialogProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (data: any) => {
    setIsSubmitting(true);
    try {
      // Clean up empty strings to undefined
      const cleanedData = {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        password: data.password,
        organizationId: data.organizationId,
        // role is selected from system-roles dropdown; value is role NAME
        role: data.role,
        // admin status depends on selected role
        isAdmin: String(data.role || "").toLowerCase() === "admin",
      };

      console.log("Creating organization admin with data:", cleanedData);
      const result = await organizationAdminsApi.createOrganizationAdmin(
        cleanedData
      );
      console.log("Organization admin created successfully:", result);

      toast.success("Organization admin created successfully!");
      setOpen(false);
      onAdminCreated?.();
    } catch (error: any) {
      console.error("Failed to create organization admin:", error);
      toast.error(
        error.response?.data?.message || "Failed to create organization admin"
      );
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
          Add Admin
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>Create New Organization Admin</DialogTitle>
        </DialogHeader>
        <OrganizationAdminForm
          onSubmit={handleSubmit}
          onCancel={handleCancel}
          isSubmitting={isSubmitting}
          submitButtonText="Create Admin"
          title=""
          description="Add a new admin to this organization. Fill in the required information below."
        />
      </DialogContent>
    </Dialog>
  );
}
