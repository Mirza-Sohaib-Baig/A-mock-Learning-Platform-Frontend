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
import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { validateImage, getImageDimensions } from "@/lib/image-validation";
import Image from "next/image";
import { X } from "lucide-react";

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
});

type OrganizationFormData = z.infer<typeof organizationSchema> & {
  logo?: File;
  logoWithName?: File;
};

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
    },
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoWithNameFile, setLogoWithNameFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoWithNamePreview, setLogoWithNamePreview] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoWithNameError, setLogoWithNameError] = useState<string | null>(null);
  const [logoDimensions, setLogoDimensions] = useState<string | null>(null);
  const [logoWithNameDimensions, setLogoWithNameDimensions] = useState<string | null>(null);

  // Refs for file inputs to reset them
  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoWithNameInputRef = useRef<HTMLInputElement>(null);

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
      });
    }
  }, [organization, form]);

  const handleLogoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setLogoFile(null);
      setLogoPreview(null);
      setLogoError(null);
      setLogoDimensions(null);
      return;
    }

    setLogoError(null);
    setLogoFile(file);

    // Create preview
    const previewUrl = URL.createObjectURL(file);
    setLogoPreview(previewUrl);

    // Get dimensions
    try {
      const dimensions = await getImageDimensions(file);
      setLogoDimensions(`${dimensions.width}x${dimensions.height}`);
    } catch (error) {
      setLogoDimensions("Unknown");
    }

    // Validate
    const validation = await validateImage(file, 64, 64);
    if (!validation.isValid) {
      setLogoError(validation.error || "Invalid logo file");
    }
  };

  const handleLogoWithNameChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      setLogoWithNameFile(null);
      setLogoWithNamePreview(null);
      setLogoWithNameError(null);
      setLogoWithNameDimensions(null);
      return;
    }

    setLogoWithNameError(null);
    setLogoWithNameFile(file);

    // Create preview
    const previewUrl = URL.createObjectURL(file);
    setLogoWithNamePreview(previewUrl);

    // Get dimensions
    try {
      const dimensions = await getImageDimensions(file);
      setLogoWithNameDimensions(`${dimensions.width}x${dimensions.height}`);
    } catch (error) {
      setLogoWithNameDimensions("Unknown");
    }

    // Validate
    const validation = await validateImage(file, 256, 60);
    if (!validation.isValid) {
      setLogoWithNameError(validation.error || "Invalid logo with name file");
    }
  };

  const handleClearLogo = () => {
    // Revoke preview URL
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }
    
    // Reset all logo state
    setLogoFile(null);
    setLogoPreview(null);
    setLogoError(null);
    setLogoDimensions(null);
    
    // Reset file input
    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  };

  const handleClearLogoWithName = () => {
    // Revoke preview URL
    if (logoWithNamePreview) {
      URL.revokeObjectURL(logoWithNamePreview);
    }
    
    // Reset all logo with name state
    setLogoWithNameFile(null);
    setLogoWithNamePreview(null);
    setLogoWithNameError(null);
    setLogoWithNameDimensions(null);
    
    // Reset file input
    if (logoWithNameInputRef.current) {
      logoWithNameInputRef.current.value = "";
    }
  };

  const handleSubmit = async (data: OrganizationFormData) => {
    // Validate files are present
    if (!logoFile) {
      setLogoError("Logo file is required");
      return;
    }
    if (!logoWithNameFile) {
      setLogoWithNameError("Logo with name file is required");
      return;
    }

    // Validate files are valid
    if (logoError || logoWithNameError) {
      return;
    }

    // Final validation
    const logoValidation = await validateImage(logoFile, 64, 64);
    if (!logoValidation.isValid) {
      setLogoError(logoValidation.error || "Invalid logo file");
      return;
    }

    const logoWithNameValidation = await validateImage(logoWithNameFile, 256, 60);
    if (!logoWithNameValidation.isValid) {
      setLogoWithNameError(logoWithNameValidation.error || "Invalid logo with name file");
      return;
    }

    await onSubmit({
      ...data,
      logo: logoFile,
      logoWithName: logoWithNameFile,
    });
  };

  const descriptionValue = form.watch("description") || "";

  // Cleanup preview URLs on unmount
  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      if (logoWithNamePreview) URL.revokeObjectURL(logoWithNamePreview);
    };
  }, [logoPreview, logoWithNamePreview]);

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

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="logo">
              Logo (64x64) <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="logo"
                ref={logoInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                onChange={handleLogoChange}
                className={logoError ? "border-red-500" : ""}
              />
              {logoFile && (
                <button
                  type="button"
                  onClick={handleClearLogo}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                  aria-label="Clear logo"
                >
                  <X className="h-4 w-4 text-gray-500 hover:text-red-500" />
                </button>
              )}
            </div>
            {logoError && (
              <p className="text-sm text-red-600">{logoError}</p>
            )}
            {logoDimensions && !logoError && (
              <p className="text-sm text-gray-500">
                Dimensions: {logoDimensions} {logoDimensions === "64x64" ? "✓" : "✗"}
              </p>
            )}
            {logoPreview && (
              <div className="mt-2 relative inline-block">
                <Image
                  src={logoPreview}
                  alt="Logo preview"
                  width={64}
                  height={64}
                  className="border rounded"
                />
                <button
                  type="button"
                  onClick={handleClearLogo}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-sm transition-colors"
                  aria-label="Clear logo"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            <p className="text-xs text-gray-500">
              Required: PNG, JPG, JPEG, GIF, WebP. Max 5MB. Exactly 64x64 pixels.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="logoWithName">
              Logo with Name (256x60) <span className="text-red-500">*</span>
            </Label>
            <div className="relative">
              <Input
                id="logoWithName"
                ref={logoWithNameInputRef}
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                onChange={handleLogoWithNameChange}
                className={logoWithNameError ? "border-red-500" : ""}
              />
              {logoWithNameFile && (
                <button
                  type="button"
                  onClick={handleClearLogoWithName}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors"
                  aria-label="Clear logo with name"
                >
                  <X className="h-4 w-4 text-gray-500 hover:text-red-500" />
                </button>
              )}
            </div>
            {logoWithNameError && (
              <p className="text-sm text-red-600">{logoWithNameError}</p>
            )}
            {logoWithNameDimensions && !logoWithNameError && (
              <p className="text-sm text-gray-500">
                Dimensions: {logoWithNameDimensions} {logoWithNameDimensions === "256x60" ? "✓" : "✗"}
              </p>
            )}
            {logoWithNamePreview && (
              <div className="mt-2 relative inline-block">
                <Image
                  src={logoWithNamePreview}
                  alt="Logo with name preview"
                  width={256}
                  height={60}
                  className="border rounded"
                />
                <button
                  type="button"
                  onClick={handleClearLogoWithName}
                  className="absolute -top-2 -right-2 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-sm transition-colors"
                  aria-label="Clear logo with name"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            )}
            <p className="text-xs text-gray-500">
              Required: PNG, JPG, JPEG, GIF, WebP. Max 5MB. Exactly 256x60 pixels.
            </p>
          </div>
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
