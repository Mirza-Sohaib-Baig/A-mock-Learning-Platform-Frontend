"use client";

import { Header } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { validateImage, getImageDimensions } from "@/lib/image-validation";
import { organizationsApi } from "@/services/organizations-api";
import { organizationAdminsApi } from "@/services/organization-admins-api";
import { useSystemRoles } from "@/hooks/use-system-roles";
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeft, Eye, EyeOff, X, Check, Upload } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

// Organization Details Schema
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

// Admin Information Schema
const adminSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  username: z.string().min(1, "Username is required"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  phoneNumber: z.string().optional(),
  role: z.string().min(1, "Role is required"),
});

type OrganizationFormData = z.infer<typeof organizationSchema>;
type AdminFormData = z.infer<typeof adminSchema>;

export default function CreateOrganizationPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("organization");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [organizationCompleted, setOrganizationCompleted] = useState(false);
  const [createdOrganizationId, setCreatedOrganizationId] = useState<string | null>(null);

  // Logo states
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoWithNameFile, setLogoWithNameFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [logoWithNamePreview, setLogoWithNamePreview] = useState<string | null>(null);
  const [logoError, setLogoError] = useState<string | null>(null);
  const [logoWithNameError, setLogoWithNameError] = useState<string | null>(null);
  const [logoDimensions, setLogoDimensions] = useState<string | null>(null);
  const [logoWithNameDimensions, setLogoWithNameDimensions] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const logoInputRef = useRef<HTMLInputElement>(null);
  const logoWithNameInputRef = useRef<HTMLInputElement>(null);

  // Fetch roles for the created organization
  const { data: roleOptions = [], isLoading: isLoadingRoles } = useSystemRoles(
    createdOrganizationId || ""
  );

  // Organization form
  const organizationForm = useForm<OrganizationFormData>({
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

  // Admin form
  const adminForm = useForm<AdminFormData>({
    resolver: zodResolver(adminSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      username: "",
      password: "",
      phoneNumber: "",
      role: "",
    },
  });

  // Set default role to "admin" when roles are loaded
  useEffect(() => {
    if (roleOptions.length > 0 && !adminForm.getValues("role")) {
      const adminRole = roleOptions.find((r) => r.name?.toLowerCase() === "admin");
      if (adminRole?.name) {
        adminForm.setValue("role", adminRole.name, { shouldValidate: true });
      } else if (roleOptions[0]?.name) {
        // Fallback to first role if "admin" not found
        adminForm.setValue("role", roleOptions[0].name, { shouldValidate: true });
      }
    }
  }, [roleOptions, adminForm]);

  // Logo handlers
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

    const previewUrl = URL.createObjectURL(file);
    setLogoPreview(previewUrl);

    try {
      const dimensions = await getImageDimensions(file);
      setLogoDimensions(`${dimensions.width}x${dimensions.height}`);
    } catch {
      setLogoDimensions("Unknown");
    }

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

    const previewUrl = URL.createObjectURL(file);
    setLogoWithNamePreview(previewUrl);

    try {
      const dimensions = await getImageDimensions(file);
      setLogoWithNameDimensions(`${dimensions.width}x${dimensions.height}`);
    } catch {
      setLogoWithNameDimensions("Unknown");
    }

    const validation = await validateImage(file, 256, 60);
    if (!validation.isValid) {
      setLogoWithNameError(validation.error || "Invalid logo with name file");
    }
  };

  const handleClearLogo = () => {
    if (logoPreview) {
      URL.revokeObjectURL(logoPreview);
    }
    setLogoFile(null);
    setLogoPreview(null);
    setLogoError(null);
    setLogoDimensions(null);
    if (logoInputRef.current) {
      logoInputRef.current.value = "";
    }
  };

  const handleClearLogoWithName = () => {
    if (logoWithNamePreview) {
      URL.revokeObjectURL(logoWithNamePreview);
    }
    setLogoWithNameFile(null);
    setLogoWithNamePreview(null);
    setLogoWithNameError(null);
    setLogoWithNameDimensions(null);
    if (logoWithNameInputRef.current) {
      logoWithNameInputRef.current.value = "";
    }
  };

  // Cleanup preview URLs
  useEffect(() => {
    return () => {
      if (logoPreview) URL.revokeObjectURL(logoPreview);
      if (logoWithNamePreview) URL.revokeObjectURL(logoWithNamePreview);
    };
  }, []);

  // Handle organization submission (Step 1)
  const handleOrganizationSubmit = async (data: OrganizationFormData) => {
    if (logoError || logoWithNameError) {
      toast.error("Please fix the logo errors before continuing");
      return;
    }

    // If organization already created, update it instead of creating a new one
    if (createdOrganizationId) {
      setIsSubmitting(true);
      try {
        const updateData = {
          name: data.name,
          email: data.email || undefined,
          address: data.address || undefined,
          phoneNumber: data.phoneNumber || undefined,
          website: data.website || undefined,
          description: data.description || undefined,
          logo: logoFile as File | undefined,
          logoWithName: logoWithNameFile as File | undefined,
        };

        console.log("Updating organization with data:", updateData);
        await organizationsApi.updateOrganization(createdOrganizationId, updateData as any);
        console.log("Organization updated successfully");

        setActiveTab("admin");
        toast.success("Organization updated successfully!");
      } catch (error: any) {
        console.error("Failed to update organization:", error);
        const errorMessage =
          error.response?.data?.message || error.message || "Failed to update organization";
        toast.error(errorMessage);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    // Create new organization
    setIsSubmitting(true);
    try {
      const cleanedData = {
        name: data.name,
        email: data.email || undefined,
        address: data.address || undefined,
        phoneNumber: data.phoneNumber || undefined,
        website: data.website || undefined,
        description: data.description || undefined,
        logo: logoFile as File | undefined,
        logoWithName: logoWithNameFile as File | undefined,
      };

      console.log("Creating organization with data:", cleanedData);
      const result = await organizationsApi.createOrganization(cleanedData as any);
      console.log("Organization created successfully:", result);

      setCreatedOrganizationId(result.organizationId);
      setOrganizationCompleted(true);
      setActiveTab("admin");
      toast.success("Organization created successfully! Now add an admin.");
    } catch (error: any) {
      console.error("Failed to create organization:", error);
      const errorMessage =
        error.response?.data?.message || error.message || "Failed to create organization";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle admin submission (Step 2)
  const handleAdminSubmit = async (data: AdminFormData) => {
    if (!createdOrganizationId) {
      toast.error("Please create an organization first");
      setActiveTab("organization");
      return;
    }

    setIsSubmitting(true);
    try {
      const adminData = {
        email: data.email,
        firstName: data.firstName,
        lastName: data.lastName,
        username: data.username,
        password: data.password,
        organizationId: createdOrganizationId,
        role: data.role,
        isAdmin: true,
      };

      console.log("Creating organization admin with data:", adminData);
      await organizationAdminsApi.createOrganizationAdmin(adminData);
      console.log("Organization admin created successfully");

      // Invalidate organizations query to ensure fresh data on redirect
      await queryClient.invalidateQueries({ queryKey: ["organizations"] });

      toast.success("Organization and admin created successfully!");
      router.push("/admin/organizations");
    } catch (error: any) {
      console.error("Failed to create organization admin:", error);
      const errorMessage =
        error.response?.data?.message || error.message || "Failed to create admin";
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle Next button click
  const handleNext = async () => {
    if (activeTab === "organization") {
      const isValid = await organizationForm.trigger();
      if (isValid) {
        organizationForm.handleSubmit(handleOrganizationSubmit)();
      }
    }
  };

  // Handle Back button
  const handleBack = () => {
    if (activeTab === "admin") {
      setActiveTab("organization");
    } else {
      router.push("/admin/organizations");
    }
  };

  // Handle Cancel
  const handleCancel = () => {
    router.push("/admin/organizations");
  };

  // Handle tab change
  const handleTabChange = (value: string) => {
    if (value === "admin" && !organizationCompleted) {
      // Don't allow switching to admin tab if organization isn't created
      toast.error("Please complete organization details first");
      return;
    }
    setActiveTab(value);
  };

  const descriptionValue = organizationForm.watch("description") || "";

  return (
    <>
      <Header>
        <div className="flex items-center gap-3">
          <h1 className="font-semibold text-base text-foreground">Create New Organization</h1>
        </div>
      </Header>

      <div className="p-6 bg-white dark:bg-background min-h-[calc(100vh-57px)]">
        <div className="max-w-3xl">
          {/* Tabs Navigation */}
          <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
            <TabsList className="bg-[#F1F1F1] dark:bg-muted h-auto p-1 rounded-lg w-auto gap-1 inline-flex">
              <TabsTrigger
                value="organization"
                className={`px-6 py-2.5 rounded-md text-sm font-medium transition-all
                  ${
                    activeTab === "organization"
                      ? "bg-white dark:bg-background text-foreground shadow-sm"
                      : organizationCompleted
                      ? "bg-transparent text-green-600 hover:bg-white/50 dark:hover:bg-background/50"
                      : "bg-transparent text-muted-foreground hover:bg-white/50 dark:hover:bg-background/50"
                  }`}
              >
                <span className="flex items-center gap-2">
                  {organizationCompleted && <Check className="h-4 w-4 text-green-600" />}
                  Organization Details
                </span>
              </TabsTrigger>
              <TabsTrigger
                value="admin"
                disabled={!organizationCompleted}
                className={`px-6 py-2.5 rounded-md text-sm font-medium transition-all
                  ${
                    activeTab === "admin"
                      ? "bg-white dark:bg-background text-foreground shadow-sm"
                      : "bg-transparent text-muted-foreground hover:bg-white/50 dark:hover:bg-background/50"
                  }
                  ${!organizationCompleted ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                Admin Information
              </TabsTrigger>
            </TabsList>

            {/* Organization Details Tab */}
            <TabsContent value="organization" className="mt-6">
              <div>
                <form className="space-y-6">
                  {/* Organization Name & Email */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">
                        Organization Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="name"
                        placeholder="Enter Organization Name"
                        {...organizationForm.register("name")}
                        className={organizationForm.formState.errors.name ? "border-red-500" : ""}
                      />
                      {organizationForm.formState.errors.name && (
                        <p className="text-sm text-red-600">
                          {organizationForm.formState.errors.name.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="email">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Enter email address"
                        {...organizationForm.register("email")}
                        className={organizationForm.formState.errors.email ? "border-red-500" : ""}
                      />
                      {organizationForm.formState.errors.email && (
                        <p className="text-sm text-red-600">
                          {organizationForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Address */}
                  <div className="space-y-2">
                    <Label htmlFor="address">Address</Label>
                    <Textarea
                      id="address"
                      placeholder="Enter organization address"
                      {...organizationForm.register("address")}
                      rows={2}
                    />
                  </div>

                  {/* Phone & Website */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="phoneNumber">Phone Number</Label>
                      <Input
                        id="phoneNumber"
                        placeholder="Enter phone number"
                        {...organizationForm.register("phoneNumber")}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="website">Website</Label>
                      <Input
                        id="website"
                        placeholder="https://example.com"
                        {...organizationForm.register("website")}
                        className={
                          organizationForm.formState.errors.website ? "border-red-500" : ""
                        }
                      />
                      {organizationForm.formState.errors.website && (
                        <p className="text-sm text-red-600">
                          {organizationForm.formState.errors.website.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Logos */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label>Logo (64x64)</Label>
                      <input
                        ref={logoInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/gif,image/webp"
                        onChange={handleLogoChange}
                        className="hidden"
                      />
                      {!logoPreview ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => logoInputRef.current?.click()}
                          className={`w-full justify-start gap-2 ${logoError ? "border-red-500" : ""}`}
                        >
                          <Upload className="h-4 w-4" />
                          Upload
                        </Button>
                      ) : (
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
                      {logoError && <p className="text-sm text-red-600">{logoError}</p>}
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
                      {!logoWithNamePreview ? (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => logoWithNameInputRef.current?.click()}
                          className={`w-full justify-start gap-2 ${logoWithNameError ? "border-red-500" : ""}`}
                        >
                          <Upload className="h-4 w-4" />
                          Upload
                        </Button>
                      ) : (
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
                      {logoWithNameError && (
                        <p className="text-sm text-red-600">{logoWithNameError}</p>
                      )}
                      {logoWithNameDimensions && !logoWithNameError && (
                        <p className="text-sm text-gray-500">
                          Dimensions: {logoWithNameDimensions}{" "}
                          {logoWithNameDimensions === "256x60" ? "✓" : "✗"}
                        </p>
                      )}
                      <p className="text-xs text-gray-500">
                        PNG, JPG, JPEG, GIF, WebP. Max 5MB. Exactly 256x60 pixels.
                      </p>
                    </div>
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      placeholder="Enter Description"
                      {...organizationForm.register("description")}
                      rows={4}
                      maxLength={2500}
                      className="resize-none"
                    />
                    <div className="flex justify-between items-center">
                      {organizationForm.formState.errors.description && (
                        <p className="text-sm text-red-600">
                          {organizationForm.formState.errors.description.message}
                        </p>
                      )}
                      <p className="text-sm text-gray-500 dark:text-gray-400 ml-auto">
                        {descriptionValue.length}/2500
                      </p>
                    </div>
                  </div>
                </form>
              </div>
            </TabsContent>

            {/* Admin Information Tab */}
            <TabsContent value="admin" className="mt-6">
              <div>
                <form onSubmit={adminForm.handleSubmit(handleAdminSubmit)} className="space-y-6">
                  {/* First Name & Last Name */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="firstName">
                        First Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="firstName"
                        placeholder="Enter first name"
                        {...adminForm.register("firstName")}
                        className={adminForm.formState.errors.firstName ? "border-red-500" : ""}
                      />
                      {adminForm.formState.errors.firstName && (
                        <p className="text-sm text-red-600">
                          {adminForm.formState.errors.firstName.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="lastName">
                        Last Name <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="lastName"
                        placeholder="Enter last name"
                        {...adminForm.register("lastName")}
                        className={adminForm.formState.errors.lastName ? "border-red-500" : ""}
                      />
                      {adminForm.formState.errors.lastName && (
                        <p className="text-sm text-red-600">
                          {adminForm.formState.errors.lastName.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Email & Username */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="adminEmail">
                        Email <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="adminEmail"
                        type="email"
                        placeholder="Enter email address"
                        {...adminForm.register("email")}
                        className={adminForm.formState.errors.email ? "border-red-500" : ""}
                      />
                      {adminForm.formState.errors.email && (
                        <p className="text-sm text-red-600">
                          {adminForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="username">
                        Username <span className="text-red-500">*</span>
                      </Label>
                      <Input
                        id="username"
                        placeholder="Enter username"
                        {...adminForm.register("username")}
                        className={adminForm.formState.errors.username ? "border-red-500" : ""}
                      />
                      {adminForm.formState.errors.username && (
                        <p className="text-sm text-red-600">
                          {adminForm.formState.errors.username.message}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Password & Phone Number */}
                  <div className="grid grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="password">
                        Password <span className="text-red-500">*</span>
                      </Label>
                      <div className="relative">
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="Enter password"
                          {...adminForm.register("password")}
                          className={`pr-10 ${
                            adminForm.formState.errors.password ? "border-red-500" : ""
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 dark:text-muted-foreground hover:text-gray-700 dark:hover:text-foreground transition-colors"
                          aria-label={showPassword ? "Hide password" : "Show password"}
                        >
                          {showPassword ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      {adminForm.formState.errors.password && (
                        <p className="text-sm text-red-600">
                          {adminForm.formState.errors.password.message}
                        </p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="adminPhoneNumber">Phone Number</Label>
                      <Input
                        id="adminPhoneNumber"
                        placeholder="Enter phone number"
                        {...adminForm.register("phoneNumber")}
                      />
                    </div>
                  </div>

                  {/* Role */}
                  <div className="space-y-2 max-w-xs">
                    <Label htmlFor="role">
                      Role <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={adminForm.watch("role") || ""}
                      onValueChange={(value) => adminForm.setValue("role", value)}
                    >
                      <SelectTrigger
                        className={adminForm.formState.errors.role ? "border-red-500" : ""}
                      >
                        <SelectValue placeholder="Select role" />
                      </SelectTrigger>
                      <SelectContent>
                        {isLoadingRoles ? (
                          <div className="px-2 py-1.5 text-sm text-gray-500 dark:text-muted-foreground">
                            Loading roles...
                          </div>
                        ) : roleOptions.length > 0 ? (
                          roleOptions.map((role) => {
                            const displayName = role.name
                              ? role.name.charAt(0).toUpperCase() + role.name.slice(1)
                              : role.name;
                            return (
                              <SelectItem key={role.id} value={role.name}>
                                {displayName}
                              </SelectItem>
                            );
                          })
                        ) : (
                          <div className="px-2 py-1.5 text-sm text-gray-500 dark:text-muted-foreground">
                            No roles available
                          </div>
                        )}
                      </SelectContent>
                    </Select>
                    {adminForm.formState.errors.role && (
                      <p className="text-sm text-red-600">
                        {adminForm.formState.errors.role.message}
                      </p>
                    )}
                  </div>
                </form>
              </div>
            </TabsContent>
          </Tabs>

          {/* Footer Buttons */}
          <div className="flex justify-end gap-3 mt-6">
            <Button type="button" variant="outline" onClick={handleCancel} disabled={isSubmitting}>
              Cancel
            </Button>

            {activeTab === "organization" && (
              <Button
                type="button"
                onClick={handleNext}
                disabled={isSubmitting}
                className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
              >
                {isSubmitting ? "Creating..." : "Next"}
              </Button>
            )}

            {activeTab === "admin" && (
              <>
                <Button type="button" variant="outline" onClick={handleBack} disabled={isSubmitting}>
                  Back
                </Button>
                <Button
                  type="button"
                  onClick={adminForm.handleSubmit(handleAdminSubmit)}
                  disabled={isSubmitting}
                  className="bg-[#0C5FED] hover:bg-[#0C5FED]/90"
                >
                  {isSubmitting ? "Creating..." : "Create"}
                </Button>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
