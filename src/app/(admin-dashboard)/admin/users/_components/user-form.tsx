"use client";

import {
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RoleMultiSelect } from "./role-multi-select";
import { useUser } from "@/hooks/use-user";
import { isSuperadminRole, getUserOrganizationIds } from "@/lib/role-utils";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { Eye, EyeOff } from "lucide-react";
import { useEffect, useState } from "react";
import { UseFormReturn } from "react-hook-form";
import { RolesApiService } from "@/services/roles-api";
import { User } from "@/types/user";

interface UserFormFieldsProps {
  form: UseFormReturn<any>;
  mode: "create" | "edit";
  isSubmitting: boolean;
  user?: User; // For edit mode
  showPassword?: boolean;
  setShowPassword?: (show: boolean) => void;
  open?: boolean; // Whether the dialog/form is open
}

export function UserFormFields({
  form,
  mode,
  isSubmitting,
  user,
  showPassword,
  setShowPassword,
  open = true,
}: UserFormFieldsProps) {
  const currentUser = useUser((state) => state.user);
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);

  // Check if current user is admin (not superadmin)
  const isCurrentUserAdmin =
    currentUser && !isSuperadminRole(currentUser.roles);

  // Check if current user is super admin
  const isCurrentUserSuperAdmin =
    currentUser && isSuperadminRole(currentUser.roles);

  // Get current user's organization ID (for non-superadmin users)
  const userOrganizationIds = currentUser
    ? getUserOrganizationIds(currentUser)
    : [];
  const userOrganizationId =
    userOrganizationIds.length > 0 ? userOrganizationIds[0] : "";

  // Get organizationId from userOrganizations for non-superadmin
  const adminOrganizationId =
    currentUser?.userOrganizations && currentUser.userOrganizations.length > 0
      ? currentUser.userOrganizations[0].organizationId
      : "";

  // Fetch organizations only if user is super admin
  const { data: organizationsList, isLoading: organizationsLoading } =
    useAllOrganizations(isCurrentUserSuperAdmin || false);

  // Fetch roles using the new API endpoint
  const fetchRoles = async (orgId: string) => {
    if (!orgId) {
      setRoles([]);
      return;
    }

    setRolesLoading(true);
    try {
      const fetchedRoles =
        await RolesApiService.getSystemRolesForOrganization(orgId);
      setRoles(fetchedRoles);
    } catch (error) {
      console.error("Failed to fetch roles:", error);
      setRoles([]);
    } finally {
      setRolesLoading(false);
    }
  };

  // Watch organizationId from form (for superadmin)
  const selectedOrganizationId = form.watch("organizationId");

  // Determine which organizationId to use for fetching roles
  // For edit mode: use selected organizationId from form (or user's org if not selected yet)
  // For create mode: use selected organizationId (superadmin) or admin's org (admin)
  const organizationIdForRoles = isCurrentUserSuperAdmin
    ? (selectedOrganizationId || (mode === "edit" && user?.userOrganizations && user.userOrganizations.length > 0 ? user.userOrganizations[0].organizationId : ""))
    : adminOrganizationId;

  // Filter out superadmin roles if current user is admin
  const availableRoles = isCurrentUserAdmin
    ? roles?.filter((role) => !isSuperadminRole([role.name]))
    : roles;

  // Fetch roles when dialog opens or organizationId changes
  useEffect(() => {
    if (open && organizationIdForRoles) {
      fetchRoles(organizationIdForRoles);
    }
  }, [open, organizationIdForRoles]);

  // For superadmin: fetch roles when organization selection changes
  useEffect(() => {
    if (isCurrentUserSuperAdmin && open && selectedOrganizationId) {
      fetchRoles(selectedOrganizationId);
    }
  }, [isCurrentUserSuperAdmin, open, selectedOrganizationId]);

  const sanitizeEmail = (raw: string) => {
    // Remove spaces and disallow characters that are not typically valid in emails.
    let value = raw.replace(/\s+/g, "");
    value = value.replace(/[^a-zA-Z0-9.!#$%&'*+/=?^_`{|}~@-]/g, "");

    // Only allow a single "@"
    const firstAt = value.indexOf("@");
    if (firstAt !== -1) {
      value =
        value.slice(0, firstAt + 1) + value.slice(firstAt + 1).replace(/@/g, "");
    }

    return value.slice(0, 50);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <FormField
        control={form.control}
        name="firstName"
        render={({ field }) => (
          <FormItem className="w-full">
            <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
              First Name <span className="text-red-500">*</span>
            </FormLabel>
            <FormControl>
              <Input
                placeholder="Enter first name"
                {...field}
                className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                disabled={isSubmitting}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="lastName"
        render={({ field }) => (
          <FormItem className="w-full">
            <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
              Last Name <span className="text-red-500">*</span>
            </FormLabel>
            <FormControl>
              <Input
                placeholder="Enter last name"
                {...field}
                className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                disabled={isSubmitting}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="email"
        render={({ field }) => (
          <FormItem className="w-full">
            <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
              Email Address <span className="text-red-500">*</span>
            </FormLabel>
            <FormControl>
              <Input
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={50}
                placeholder="Enter email address"
                {...field}
                onChange={(e) => field.onChange(sanitizeEmail(e.target.value))}
                className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                disabled={isSubmitting}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="phoneNumber"
        render={({ field }) => (
          <FormItem className="w-full">
            <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
              Phone Number
            </FormLabel>
            <FormControl>
              <Input
                type="tel"
                inputMode="tel"
                pattern="[0-9+\\-() ]*"
                placeholder="Enter phone number"
                {...field}
                onChange={(e) => {
                  const raw = e.target.value;
                  const sanitized = raw.replace(/[^0-9+\-() ]/g, "");
                  field.onChange(sanitized);
                }}
                className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                disabled={isSubmitting}
              />
            </FormControl>
            <FormMessage />
          </FormItem>
        )}
      />

      {/* Password field - only in create mode */}
      {mode === "create" && (
        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                Password <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter password"
                    {...field}
                    className="w-full pr-10 border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                    disabled={isSubmitting}
                  />
                  {setShowPassword && (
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
                  )}
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}


      {/* Organization Selection - Only for Super Admin */}
      {isCurrentUserSuperAdmin && (
        <FormField
          control={form.control}
          name="organizationId"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                Organization <span className="text-red-500">*</span>
              </FormLabel>
              <Select
                onValueChange={field.onChange}
                value={field.value}
                disabled={organizationsLoading || isSubmitting}
              >
                <FormControl>
                  <SelectTrigger className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground">
                    <SelectValue
                      placeholder={
                        organizationsLoading
                          ? "Loading organizations..."
                          : "Select organization"
                      }
                    />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {organizationsLoading ? (
                    <SelectItem value="loading" disabled>
                      Loading organizations...
                    </SelectItem>
                  ) : !organizationsList || organizationsList.length === 0 ? (
                    <SelectItem value="no-orgs" disabled>
                      No organizations available
                    </SelectItem>
                  ) : (
                    organizationsList.map((org) => (
                      <SelectItem key={org.organizationId} value={org.organizationId}>
                        {org.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* Role field - Only for non-superadmin users */}
      {!isCurrentUserSuperAdmin && (
        <FormField
          control={form.control}
          name="roleIds"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                Role <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <RoleMultiSelect
                  roles={availableRoles || []}
                  selectedIds={field.value || []}
                  onSelectionChange={field.onChange}
                  disabled={rolesLoading || isSubmitting}
                  error={form.formState.errors.roleIds?.message}
                  placeholder={rolesLoading ? "Loading roles..." : "Select roles"}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}

      {/* Role field - Only for Super Admin (after Organization) */}
      {isCurrentUserSuperAdmin && (
        <FormField
          control={form.control}
          name="roleIds"
          render={({ field }) => (
            <FormItem className="w-full">
              <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                Role <span className="text-red-500">*</span>
              </FormLabel>
              <FormControl>
                <RoleMultiSelect
                  roles={availableRoles || []}
                  selectedIds={field.value || []}
                  onSelectionChange={field.onChange}
                  disabled={rolesLoading || isSubmitting}
                  error={form.formState.errors.roleIds?.message}
                  placeholder={rolesLoading ? "Loading roles..." : "Select roles"}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      )}
    </div>
  );
}
