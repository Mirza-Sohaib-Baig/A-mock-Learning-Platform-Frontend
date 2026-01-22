"use client";

import { Button } from "@/components/ui/button";
import {
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiOrganization } from "@/services/organizations-api";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const organizationSchema = z.object({
  name: z.string().min(1, "Organization name is required"),
  email: z.string().email("Please enter a valid email address"),
  address: z.string().optional(),
  phoneNumber: z.string().optional(),
  website: z
    .string()
    .url("Please enter a valid website URL")
    .optional()
    .or(z.literal("")),
  description: z
    .string()
    .max(2500, "Description must not exceed 2500 characters")
    .optional(),
  logoUrl: z
    .string()
    .url("Please enter a valid logo URL")
    .optional()
    .or(z.literal("")),
});

type OrganizationFormData = z.infer<typeof organizationSchema>;

interface OrganizationFormProps {
  organization?: ApiOrganization;
  onSubmit: (data: OrganizationFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitButtonText: string;
  title: string;
  description: string;
}

export function OrganizationForm({
  organization,
  onSubmit,
  onCancel,
  isSubmitting,
  submitButtonText,
  title,
  description,
}: OrganizationFormProps) {
  const form = useForm<OrganizationFormData>({
    resolver: zodResolver(organizationSchema),
    defaultValues: {
      name: "",
      email: "",
      address: "",
      phoneNumber: "",
      website: "",
      description: "",
      logoUrl: "",
    },
  });

  // Populate form with organization data when editing
  useEffect(() => {
    if (organization) {
      form.reset({
        name: organization.name || "",
        email: organization.email || "",
        address: organization.address || "",
        phoneNumber: organization.phoneNumber || "",
        website: organization.website || "",
        description: organization.description || "",
        logoUrl: organization.logoUrl || "",
      });
    }
  }, [organization, form]);

  const handleSubmit = async (data: OrganizationFormData) => {
    await onSubmit(data);
  };

  const descriptionValue = form.watch("description") || "";

  return (
    <div className="space-y-4">
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{description}</DialogDescription>
      </DialogHeader>

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="name">
              Organization Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="name"
              placeholder="Enter organization name"
              {...form.register("name")}
              className={form.formState.errors.name ? "border-red-500" : ""}
            />
            {form.formState.errors.name && (
              <p className="text-sm text-red-600">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">
              Email <span className="text-red-500">*</span>
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="Enter email address"
              {...form.register("email")}
              className={form.formState.errors.email ? "border-red-500" : ""}
            />
            {form.formState.errors.email && (
              <p className="text-sm text-red-600">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="address">Address</Label>
          <Textarea
            id="address"
            placeholder="Enter organization address"
            {...form.register("address")}
            rows={2}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="phoneNumber">Phone Number</Label>
            <Input
              id="phoneNumber"
              placeholder="Enter phone number"
              {...form.register("phoneNumber")}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="website">Website</Label>
            <Input
              id="website"
              placeholder="https://example.com"
              {...form.register("website")}
              className={form.formState.errors.website ? "border-red-500" : ""}
            />
            {form.formState.errors.website && (
              <p className="text-sm text-red-600">
                {form.formState.errors.website.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="logoUrl">Logo URL</Label>
          <Input
            id="logoUrl"
            placeholder="https://example.com/logo.png"
            {...form.register("logoUrl")}
            className={form.formState.errors.logoUrl ? "border-red-500" : ""}
          />
          {form.formState.errors.logoUrl && (
            <p className="text-sm text-red-600">
              {form.formState.errors.logoUrl.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            placeholder="Enter organization description"
            {...form.register("description")}
            rows={5}
            maxLength={2500}
            className="resize-none overflow-y-auto"
            style={{ maxHeight: "200px" }}
          />
          <div className="flex justify-between items-center">
            {form.formState.errors.description && (
              <p className="text-sm text-red-600">
                {form.formState.errors.description.message}
              </p>
            )}
            <p className="text-sm text-gray-500 dark:text-gray-400 ml-auto">
              {descriptionValue.length}/2500
            </p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
          >
            {isSubmitting ? "Saving..." : submitButtonText}
          </Button>
        </div>
      </form>
    </div>
  );
}
