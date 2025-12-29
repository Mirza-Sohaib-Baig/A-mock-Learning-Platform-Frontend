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
import { useRoles } from "@/hooks/use-roles";
import { useUser } from "@/hooks/use-user";
import { useUsers } from "@/hooks/use-users";
import { isSuperadminRole, getUserOrganizationIds } from "@/lib/role-utils";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { CreateUserFormData, getCreateUserSchema } from "./schemas/create-user";

interface CreateNewUserProps {
  children: React.ReactNode;
}

export function CreateNewUser({ children }: CreateNewUserProps) {
  const [open, setOpen] = useState(false);
  const { createUser, isCreating } = useUsers();
  const { roles, loading: rolesLoading, refetch: refetchRoles } = useRoles();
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

  // Fetch organizations only if user is super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isCurrentUserSuperAdmin || false);

  // Filter out superadmin roles if current user is admin
  const availableRoles = isCurrentUserAdmin
    ? roles?.filter((role) => !isSuperadminRole([role.name]))
    : roles;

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
      roleId: "",
      assignedTier: "",
      organizationId: isCurrentUserSuperAdmin ? "" : userOrganizationId, // Set organization ID for non-superadmin users
    },
  });

  // Update organization ID when user changes (for non-superadmin)
  useEffect(() => {
    if (!isCurrentUserSuperAdmin && userOrganizationId) {
      form.setValue("organizationId", userOrganizationId);
    }
  }, [isCurrentUserSuperAdmin, userOrganizationId, form]);

  // Watch for roleId changes to show/hide assigned tier field
  const selectedRoleId = form.watch("roleId");

  // Fetch roles when dialog opens
  useEffect(() => {
    if (open) {
      refetchRoles();
    }
  }, [open, refetchRoles]);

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

              <FormField
                control={form.control}
                name="roleId"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                      Role <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={rolesLoading || isCreating}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground">
                          <SelectValue
                            placeholder={
                              rolesLoading ? "Loading roles..." : "Select role"
                            }
                          />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {availableRoles && availableRoles.length > 0 ? (
                          availableRoles.map((role) => (
                            <SelectItem key={role.id} value={role.id}>
                              {role.name || "Unnamed Role"}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="" disabled>
                            {rolesLoading ? "Loading..." : "No roles available"}
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Assigned Tier field - only show when a role is selected */}
              {selectedRoleId && (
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
