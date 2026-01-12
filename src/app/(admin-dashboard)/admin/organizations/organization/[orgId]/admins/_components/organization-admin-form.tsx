"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ApiOrganizationAdmin } from "@/services/organization-admins-api";
import { useSystemRoles } from "@/hooks/use-system-roles";
import { zodResolver } from "@hookform/resolvers/zod";
import { useParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Eye, EyeOff } from "lucide-react";

const baseSchema = {
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Please enter a valid email address"),
  username: z.string().min(1, "Username is required"),
  role: z.string().min(1, "Role is required"),
  isAdmin: z.boolean(),
  organizationId: z.string().min(1, "Organization ID is required"),
};

const organizationAdminSchema = z.object({
  ...baseSchema,
  password: z.string().optional(),
});

// Create a separate schema for create (password required)
const createOrganizationAdminSchema = z.object({
  ...baseSchema,
  password: z.string().min(6, "Password must be at least 6 characters"),
});

// Define a consistent form data type
type OrganizationAdminFormData = {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password?: string;
  role: string;
  isAdmin: boolean;
  organizationId: string;
};

interface OrganizationAdminFormProps {
  admin?: ApiOrganizationAdmin;
  onSubmit: (data: OrganizationAdminFormData) => Promise<void>;
  onCancel: () => void;
  isSubmitting: boolean;
  submitButtonText: string;
  title: string;
  description: string;
  isEdit?: boolean;
}

export function OrganizationAdminForm({
  admin,
  onSubmit,
  onCancel,
  isSubmitting,
  submitButtonText,
  title,
  description,
  isEdit = false,
}: OrganizationAdminFormProps) {
  const params = useParams();
  const orgId = params.orgId as string;
  const { data: roleOptions = [], isLoading: isLoadingRoles } = useSystemRoles(orgId);
  const [showPassword, setShowPassword] = useState(false);
  const previousAdminIdRef = useRef<string | undefined>(undefined);
  const previousRoleIdRef = useRef<string | undefined>(undefined);

  // Use different schema based on whether we're editing or creating
  const schema = isEdit
    ? organizationAdminSchema
    : createOrganizationAdminSchema;

  const form = useForm<OrganizationAdminFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      username: "",
      password: "",
      role: "",
      isAdmin: true,
      organizationId: orgId,
    },
  });

  // If roles are loaded, default-select "admin" role (by name) for convenience (only in create mode)
  useEffect(() => {
    if (isEdit) return; // Don't set default role in edit mode
    if (!roleOptions.length) return;
    const current = form.getValues("role");
    if (current) return;
    const adminRole = roleOptions.find((r) => r.name?.toLowerCase() === "admin");
    if (adminRole?.name) {
      form.setValue("role", adminRole.name, { shouldValidate: true });
    }
  }, [roleOptions, form, isEdit]);

  // Main effect: Populate form with admin data when editing - runs when admin or roleOptions change
  useEffect(() => {
    if (!admin || !isEdit) {
      if (!admin && isEdit) {
        // Reset refs when admin is cleared
        previousAdminIdRef.current = undefined;
        previousRoleIdRef.current = undefined;
      }
      return;
    }

    const currentAdminId = admin.userId;
    const adminChanged = previousAdminIdRef.current !== currentAdminId;
    
    // Get roleId from admin (API returns roleId in the role field)
    const adminRoleId = admin.roleId || admin.role;
    
    if (adminChanged) {
      previousAdminIdRef.current = currentAdminId;
      previousRoleIdRef.current = adminRoleId;
      
      // Find role by ID if roleOptions are available
      let roleName = "";
      if (adminRoleId && roleOptions.length > 0 && !isLoadingRoles) {
        const matchedRole = roleOptions.find((r) => r.id === adminRoleId);
        roleName = matchedRole?.name || "";
      }
      
      // Reset form with all fields including role if available
      form.reset({
        firstName: admin.firstName || "",
        lastName: admin.lastName || "",
        email: admin.email || "",
        username: admin.username || "",
        password: "", // Don't populate password for security
        role: roleName, // Set role if roleOptions are loaded, otherwise empty
        isAdmin: admin.isAdmin ?? true,
        organizationId: admin.organizationId || "",
      });
    } else if (adminRoleId && roleOptions.length > 0 && !isLoadingRoles) {
      // Admin hasn't changed but roleOptions might have loaded - set role if not already set
      const currentFormRole = form.getValues("role");
      const matchedRole = roleOptions.find((r) => r.id === adminRoleId);
      
      if (matchedRole && currentFormRole !== matchedRole.name) {
        form.setValue("role", matchedRole.name, { shouldValidate: false, shouldDirty: false });
        previousRoleIdRef.current = adminRoleId;
      }
    }
  }, [admin?.userId, admin?.roleId, admin?.role, isEdit, form, roleOptions, isLoadingRoles]);

  const handleSubmit = async (data: OrganizationAdminFormData) => {
    await onSubmit(data);
  };

  return (
    <div className="space-y-4">
      {title && (
        <div>
          <h2 className="text-lg font-semibold">{title}</h2>
          <p className="text-sm text-gray-600 dark:text-muted-foreground mt-1">{description}</p>
        </div>
      )}
      {!title && description && (
        <div>
          <p className="text-sm text-gray-600">{description}</p>
        </div>
      )}

      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="firstName">
              First Name <span className="text-red-500">*</span>
            </Label>
            <Input
              id="firstName"
              placeholder="Enter first name"
              {...form.register("firstName")}
              className={
                form.formState.errors.firstName ? "border-red-500" : ""
              }
            />
            {form.formState.errors.firstName && (
              <p className="text-sm text-red-600">
                {form.formState.errors.firstName.message}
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
              {...form.register("lastName")}
              className={form.formState.errors.lastName ? "border-red-500" : ""}
            />
            {form.formState.errors.lastName && (
              <p className="text-sm text-red-600">
                {form.formState.errors.lastName.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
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

          <div className="space-y-2">
            <Label htmlFor="username">
              Username <span className="text-red-500">*</span>
            </Label>
            <Input
              id="username"
              placeholder="Enter username"
              {...form.register("username")}
              className={form.formState.errors.username ? "border-red-500" : ""}
            />
            {form.formState.errors.username && (
              <p className="text-sm text-red-600">
                {form.formState.errors.username.message}
              </p>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="password">
            Password {!isEdit && <span className="text-red-500">*</span>}
            {isEdit && (
              <span className="text-gray-500 dark:text-muted-foreground text-xs ml-2">
                (Leave blank to keep current password)
              </span>
            )}
          </Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder={
                isEdit ? "Enter new password (optional)" : "Enter password"
              }
              {...form.register("password")}
              className={`pr-10 ${form.formState.errors.password ? "border-red-500" : ""}`}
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
          {form.formState.errors.password && (
            <p className="text-sm text-red-600">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="role">
              Role <span className="text-red-500">*</span>
            </Label>
            <Select
              key={`role-select-${admin?.userId || 'new'}-${form.watch("role")}`}
              value={form.watch("role") || ""}
              onValueChange={(value) => form.setValue("role", value)}
            >
              <SelectTrigger
                className={form.formState.errors.role ? "border-red-500" : ""}
              >
                <SelectValue placeholder="Select role" />
              </SelectTrigger>
              <SelectContent>
                {isLoadingRoles ? (
                  <div className="px-2 py-1.5 text-sm text-gray-500 dark:text-muted-foreground">Loading roles...</div>
                ) : roleOptions.length > 0 ? (
                  roleOptions.map((r) => {
                    // Capitalize first letter for display only (actual value remains unchanged)
                    const displayName = r.name ? r.name.charAt(0).toUpperCase() + r.name.slice(1) : r.name;
                    return (
                      <SelectItem key={r.id} value={r.name}>
                        {displayName}
                      </SelectItem>
                    );
                  })
                ) : (
                  <div className="px-2 py-1.5 text-sm text-gray-500 dark:text-muted-foreground">No roles available</div>
                )}
              </SelectContent>
            </Select>
            {form.formState.errors.role && (
              <p className="text-sm text-red-600">
                {form.formState.errors.role.message}
              </p>
            )}
          </div>

          {/* Admin Status intentionally hidden (defaults to true) */}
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
