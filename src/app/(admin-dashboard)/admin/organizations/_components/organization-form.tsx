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
import { X, Upload } from "lucide-react";

const organizationSchema = z.object({
  name: z.string().min(1, "Organization name is required"),
  email: z.union([
    z.string().email("Please enter a valid email address"),
    z.literal("")
  ]).optional(),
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
  
  // State for existing logos from API
  const [existingLogoUrl, setExistingLogoUrl] = useState<string | null>(null);
  const [existingLogoWithNameUrl, setExistingLogoWithNameUrl] = useState<string | null>(null);
  const [removeExistingLogo, setRemoveExistingLogo] = useState<boolean>(false);
  const [removeExistingLogoWithName, setRemoveExistingLogoWithName] = useState<boolean>(false);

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
      
      // Load existing logos from API response
      if (organization.logos) {
        setExistingLogoUrl(organization.logos.logo || null);
        setExistingLogoWithNameUrl(organization.logos.logoWithName || null);
        setRemoveExistingLogo(false);
        setRemoveExistingLogoWithName(false);
      } else {
        setExistingLogoUrl(null);
        setExistingLogoWithNameUrl(null);
        setRemoveExistingLogo(false);
        setRemoveExistingLogoWithName(false);
      }
      
      // Reset file uploads when loading existing organization
      setLogoFile(null);
      setLogoWithNameFile(null);
      setLogoPreview(null);
      setLogoWithNamePreview(null);
      setLogoError(null);
      setLogoWithNameError(null);
      setLogoDimensions(null);
      setLogoWithNameDimensions(null);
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
    // When a new file is uploaded, cancel removal of existing logo
    setRemoveExistingLogo(false);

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
    // When a new file is uploaded, cancel removal of existing logo
    setRemoveExistingLogoWithName(false);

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
    // If there's a preview (newly uploaded file), clear it
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
      setLogoFile(null);
      setLogoPreview(null);
      setLogoError(null);
      setLogoDimensions(null);
      
      // Reset file input
      if (logoInputRef.current) {
        logoInputRef.current.value = "";
      }
    }
    // If there's an existing logo, mark it for removal
    else if (existingLogoUrl) {
      setRemoveExistingLogo(true);
    }
  };

  const handleClearLogoWithName = () => {
    // If there's a preview (newly uploaded file), clear it
    if (logoWithNamePreview) {
      URL.revokeObjectURL(logoWithNamePreview);
      setLogoWithNameFile(null);
      setLogoWithNamePreview(null);
      setLogoWithNameError(null);
      setLogoWithNameDimensions(null);
      
      // Reset file input
      if (logoWithNameInputRef.current) {
        logoWithNameInputRef.current.value = "";
      }
    }
    // If there's an existing logo, mark it for removal
    else if (existingLogoWithNameUrl) {
      setRemoveExistingLogoWithName(true);
    }
  };

  const handleSubmit = async (data: OrganizationFormData) => {
    // Validate files are valid if provided
    if (logoError || logoWithNameError) {
      return;
    }

    // Final validation only if files are provided
    if (logoFile) {
      const logoValidation = await validateImage(logoFile, 64, 64);
      if (!logoValidation.isValid) {
        setLogoError(logoValidation.error || "Invalid logo file");
        return;
      }
    }

    if (logoWithNameFile) {
      const logoWithNameValidation = await validateImage(logoWithNameFile, 256, 60);
      if (!logoWithNameValidation.isValid) {
        setLogoWithNameError(logoWithNameValidation.error || "Invalid logo with name file");
        return;
      }
    }

    await onSubmit({
      ...data,
      logo: logoFile || undefined,
      logoWithName: logoWithNameFile || undefined,
      // Only send remove flag if there's an existing logo, user clicked X to remove it, and no new file is uploaded
      removeLogo: existingLogoUrl && removeExistingLogo && !logoFile ? true : undefined,
      removeLogoWithName: existingLogoWithNameUrl && removeExistingLogoWithName && !logoWithNameFile ? true : undefined,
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
              Primary Email Contact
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
            <Label>Logo (64x64)</Label>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
              onChange={handleLogoChange}
              className="hidden"
            />
            {/* Show upload button if no preview and no existing logo */}
            {!logoPreview && (!existingLogoUrl || removeExistingLogo) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => logoInputRef.current?.click()}
                className={`w-full justify-start gap-2 ${logoError ? "border-red-500" : ""}`}
              >
                <Upload className="h-4 w-4" />
                Upload
              </Button>
            )}
            {/* Show preview for newly uploaded file */}
            {logoPreview && (
              <div className="relative inline-block">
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
            {/* Show existing logo if available and not removed */}
            {existingLogoUrl && !logoPreview && !removeExistingLogo && (
              <div className="relative inline-block">
                <Image
                  src={existingLogoUrl}
                  alt="Current logo"
                  width={64}
                  height={64}
                  className="border rounded"
                  unoptimized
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
            {logoError && (
              <p className="text-sm text-red-600">{logoError}</p>
            )}
            {logoDimensions && !logoError && (
              <p className="text-sm text-gray-500">
                Dimensions: {logoDimensions} {logoDimensions === "64x64" ? "✓" : "✗"}
              </p>
            )}
            <p className="text-xs text-gray-500">
              PNG, JPG, JPEG, GIF, WebP. Max 5MB. Exactly 64x64 pixels.
            </p>
          </div>

          <div className="space-y-2">
            <Label>Logo with Name (256x60)</Label>
            <input
              ref={logoWithNameInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
              onChange={handleLogoWithNameChange}
              className="hidden"
            />
            {/* Show upload button if no preview and no existing logo */}
            {!logoWithNamePreview && (!existingLogoWithNameUrl || removeExistingLogoWithName) && (
              <Button
                type="button"
                variant="outline"
                onClick={() => logoWithNameInputRef.current?.click()}
                className={`w-full justify-start gap-2 ${logoWithNameError ? "border-red-500" : ""}`}
              >
                <Upload className="h-4 w-4" />
                Upload
              </Button>
            )}
            {/* Show preview for newly uploaded file */}
            {logoWithNamePreview && (
              <div className="relative inline-block">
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
            {/* Show existing logo if available and not removed */}
            {existingLogoWithNameUrl && !logoWithNamePreview && !removeExistingLogoWithName && (
              <div className="relative inline-block">
                <Image
                  src={existingLogoWithNameUrl}
                  alt="Current logo with name"
                  width={256}
                  height={60}
                  className="border rounded"
                  unoptimized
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
            {logoWithNameError && (
              <p className="text-sm text-red-600">{logoWithNameError}</p>
            )}
            {logoWithNameDimensions && !logoWithNameError && (
              <p className="text-sm text-gray-500">
                Dimensions: {logoWithNameDimensions} {logoWithNameDimensions === "256x60" ? "✓" : "✗"}
              </p>
            )}
            <p className="text-xs text-gray-500">
              PNG, JPG, JPEG, GIF, WebP. Max 5MB. Exactly 256x60 pixels.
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
