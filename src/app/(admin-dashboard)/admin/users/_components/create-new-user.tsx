"use client";

import { Button } from "@/components/ui/button";
import { DatePicker } from "@/components/ui/date-picker";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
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
import { useUsers } from "@/hooks/use-users";
import { isSuperadminRole, getUserOrganizationIds } from "@/lib/role-utils";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { CreateUserFormData, getCreateUserSchema } from "./schemas/create-user";
import { RolesApiService } from "@/services/roles-api";

interface CreateNewUserProps {
  children: React.ReactNode;
}

export function CreateNewUser({ children }: CreateNewUserProps) {
  const [open, setOpen] = useState(false);
  const { createUser, isCreating } = useUsers();
  const [roles, setRoles] = useState<{ id: string; name: string }[]>([]);
  const [rolesLoading, setRolesLoading] = useState(false);
  const currentUser = useUser((state) => state.user);

  const sanitizeEmail = (raw: string) => {
    // Remove spaces and disallow characters that are not typically valid in emails.
    // Keep it pragmatic (not a full RFC parser) to prevent "paragraph" input.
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

  // Check if current user is admin (not superadmin)
  const isCurrentUserAdmin =
    currentUser && !isSuperadminRole(currentUser.roles);
  
  // Check if current user is super admin
  const isCurrentUserSuperAdmin = currentUser && isSuperadminRole(currentUser.roles);

  // Get current user's organization ID (for non-superadmin users)
  const userOrganizationIds = currentUser ? getUserOrganizationIds(currentUser) : [];
  const userOrganizationId = userOrganizationIds.length > 0 ? userOrganizationIds[0] : "";
  
  // Get organizationId from userOrganizations for non-superadmin
  const adminOrganizationId = currentUser?.userOrganizations && currentUser.userOrganizations.length > 0
    ? currentUser.userOrganizations[0].organizationId
    : "";

  // Fetch organizations only if user is super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isCurrentUserSuperAdmin || false);

  // Fetch roles using the new API endpoint
  const fetchRoles = async (orgId: string) => {
    if (!orgId) {
      setRoles([]);
      return;
    }

    setRolesLoading(true);
    try {
      const fetchedRoles = await RolesApiService.getSystemRolesForOrganization(orgId);
      setRoles(fetchedRoles);
    } catch (error) {
      console.error("Failed to fetch roles:", error);
      setRoles([]);
    } finally {
      setRolesLoading(false);
    }
  };

  const schema = useMemo(
    () => getCreateUserSchema(!!isCurrentUserSuperAdmin),
    [isCurrentUserSuperAdmin]
  );

  const form = useForm<CreateUserFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      department: "",
      joinDate: undefined,
      roleIds: [],
      assignedTier: "",
      organizationId: isCurrentUserSuperAdmin ? "" : userOrganizationId, // Set organization ID for non-superadmin users
    },
  });

  // Watch organizationId from form (for superadmin)
  const selectedOrganizationId = form.watch("organizationId");
  
  // Determine which organizationId to use for fetching roles
  const organizationIdForRoles = isCurrentUserSuperAdmin 
    ? selectedOrganizationId 
    : adminOrganizationId;

  // Filter out superadmin roles if current user is admin
  const availableRoles = isCurrentUserAdmin
    ? roles?.filter((role) => !isSuperadminRole([role.name]))
    : roles;

  // Update organization ID when user changes (for non-superadmin)
  useEffect(() => {
    if (!isCurrentUserSuperAdmin && userOrganizationId) {
      form.setValue("organizationId", userOrganizationId);
    }
  }, [isCurrentUserSuperAdmin, userOrganizationId, form]);

  // Watch for roleIds changes to show/hide assigned tier field
  const selectedRoleIds = form.watch("roleIds");
  const hasRoleSelected = selectedRoleIds && selectedRoleIds.length > 0;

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

  // Handle dialog close - prevent closing if creating
  const handleOpenChange = (newOpen: boolean) => {
    if (isCreating) {
      // Don't allow closing while creating
      return;
    }
    setOpen(newOpen);
    if (!newOpen) {
      // Reset form when closing
      form.reset();
    }
  };

  const onSubmit = async (data: CreateUserFormData) => {
    // Convert date to ISO string format
    const payload: any = {
      ...data,
      joinDate: data.joinDate.toISOString().split("T")[0], // Format as YYYY-MM-DD
    };

    // For non-superadmin users, ensure organizationId is set to their organization
    if (!isCurrentUserSuperAdmin && userOrganizationId) {
      payload.organizationId = userOrganizationId;
    }

    // Remove organizationId if it's empty string (should not happen for super admin due to validation)
    if (payload.organizationId === "") {
      delete payload.organizationId;
    }

    try {
      await createUser(payload);
      // Only close and reset on success
      setOpen(false);
      form.reset();
    } catch (error) {
      // Error is handled by the mutation, don't close popup
      console.error("Failed to create user:", error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            Create New User
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                      Full Name <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter full name"
                        {...field}
                        className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                        disabled={isCreating}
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
                        disabled={isCreating}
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
                      Phone Number <span className="text-red-500">*</span>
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
                        disabled={isCreating}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                      Department <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter department"
                        {...field}
                        className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                        disabled={isCreating}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="joinDate"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                      Join Date <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <DatePicker
                        date={field.value}
                        onDateChange={field.onChange}
                        placeholder="Select join date"
                        className="w-full text-[#333] dark:text-foreground"
                        disabled={isCreating}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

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
                          disabled={rolesLoading || isCreating}
                          error={form.formState.errors.roleIds?.message}
                          placeholder={rolesLoading ? "Loading roles..." : "Select roles"}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Assigned Tier field - only show when a role is selected */}
              {hasRoleSelected && (
                <FormField
                  control={form.control}
                  name="assignedTier"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                        Assign Tier <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={isCreating}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground">
                            <SelectValue placeholder="Select tier" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="free">Free</SelectItem>
                          <SelectItem value="core">Core</SelectItem>
                          <SelectItem value="advance">Advance</SelectItem>
                        </SelectContent>
                      </Select>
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
                        disabled={organizationsLoading || isCreating}
                      >
                        <FormControl>
                          <SelectTrigger className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground">
                            <SelectValue
                              placeholder={
                                organizationsLoading ? "Loading organizations..." : "Select organization"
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
                          disabled={rolesLoading || isCreating}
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

            <div className="flex justify-end gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleOpenChange(false)}
                className="text-[#666] dark:text-muted-foreground border-[#E4E4E4] dark:border-border"
                disabled={isCreating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
                disabled={isCreating}
              >
                {isCreating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  "Create User"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
