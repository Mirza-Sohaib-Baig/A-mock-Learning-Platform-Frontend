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
import { isSuperadminRole } from "@/lib/role-utils";
import { useAllOrganizations } from "@/hooks/use-organizations";
import { User } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { UpdateUserFormData, updateUserSchema } from "./schemas/create-user";

interface EditUserProps {
  children?: React.ReactNode;
  user: User;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

// Client-side only wrapper to prevent hydration issues
function ClientOnly({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  return <>{children}</>;
}

export function EditUser({
  children,
  user,
  open: externalOpen,
  onOpenChange: externalOnOpenChange,
}: EditUserProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const { updateUser, isUpdating } = useUsers();
  const { roles, loading: rolesLoading, refetch: refetchRoles } = useRoles();
  const currentUser = useUser((state) => state.user);

  // Check if current user is admin (not superadmin)
  const isCurrentUserAdmin =
    currentUser && !isSuperadminRole(currentUser.roles);
  
  // Check if current user is super admin
  const isCurrentUserSuperAdmin = currentUser && isSuperadminRole(currentUser.roles);

  // Fetch organizations only if user is super admin
  const { data: organizationsList, isLoading: organizationsLoading } = useAllOrganizations(isCurrentUserSuperAdmin || false);

  // Filter out superadmin roles if current user is admin
  const availableRoles = isCurrentUserAdmin
    ? roles?.filter((role) => !isSuperadminRole([role.name]))
    : roles;

  // Use external state if provided, otherwise use internal state
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = externalOnOpenChange || setInternalOpen;

  const form = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phoneNumber: "",
      department: "",
      joinDate: undefined,
      roleId: "",
      status: "active",
      organizationId: "",
    },
  });

  // Reset form when user data changes
  useEffect(() => {
    if (user && open) {
      console.log("EditUser - Resetting form with user data:", user);

      // Combine firstName and lastName into fullName
      const fullName =
        user?.fullName ||
        user?.name ||
        `${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
        "";

      // Determine roleId from various possible sources
      let roleId = user?.roleId || "";

      // If roleId is not available, try to find it from roles array
      if (!roleId && user?.roles && user.roles.length > 0) {
        roleId = user.roles[0].id;
        console.log("EditUser - Found roleId from roles array:", roleId);
      }

      // If still no roleId but we have roleName, we'll need to find the role by name
      if (!roleId && user?.roleName) {
        console.log(
          "EditUser - Have roleName but no roleId, will need to find role by name:",
          user.roleName
        );
      }

      // Convert status to proper format (1/0 -> active/inactive)
      let status: "active" | "inactive" = "active";
      if (user?.status !== undefined) {
        if (typeof user.status === "number") {
          status = user.status === 1 ? "active" : "inactive";
        } else if (typeof user.status === "string") {
          status = user.status.toLowerCase() as "active" | "inactive";
        }
      }

      // Handle date conversion safely to avoid hydration issues
      let joinDate: Date | undefined = undefined;
      if (user?.joinDate) {
        try {
          joinDate = new Date(user.joinDate);
          // Check if date is valid
          if (isNaN(joinDate.getTime())) {
            joinDate = undefined;
          }
        } catch (error) {
          console.warn("Invalid date format:", user.joinDate);
          joinDate = undefined;
        }
      }

      // Get current organization ID from userOrganizations
      const currentOrganizationId = user?.userOrganizations && user.userOrganizations.length > 0
        ? user.userOrganizations[0].organizationId
        : "";

      const formData = {
        fullName: fullName,
        email: user?.email || "",
        phoneNumber: user?.phoneNumber || "",
        department: user?.department || "",
        joinDate: joinDate,
        roleId: roleId,
        status: status,
        organizationId: currentOrganizationId,
      };

      console.log("EditUser - Form data to set:", formData);
      console.log(
        "EditUser - Role debugging - roleId:",
        roleId,
        "roleName:",
        user?.roleName,
        "roles array:",
        user?.roles
      );
      form.reset(formData);
    }
  }, [user, open, form]);

  // Watch for roleId changes to show/hide assigned tier field
  const selectedRoleId = form.watch("roleId");

  // Fetch roles when dialog opens
  useEffect(() => {
    if (open) {
      refetchRoles();
    }
  }, [open, refetchRoles]);

  // Find roleId by roleName when roles are loaded
  useEffect(() => {
    if (
      open &&
      roles &&
      roles.length > 0 &&
      user?.roleName &&
      !user?.roleId &&
      !user?.roles
    ) {
      // Find role by name
      const matchingRole = roles.find((role) => role.name === user.roleName);
      if (matchingRole) {
        console.log("EditUser - Found matching role by name:", matchingRole);
        form.setValue("roleId", matchingRole.id);
      }
    }
  }, [open, roles, user?.roleName, user?.roleId, user?.roles, form]);

  // Debug logging
  useEffect(() => {
    if (open) {
      console.log("EditUser - user:", user);
      console.log("EditUser - user.fullName:", user?.fullName);
      console.log("EditUser - user.firstName:", user?.firstName);
      console.log("EditUser - user.lastName:", user?.lastName);
      console.log("EditUser - user.name:", user?.name);
      console.log("EditUser - user.roleId:", user?.roleId);
      console.log("EditUser - user.roleName:", user?.roleName);
      console.log("EditUser - user.roles:", user?.roles);
      console.log("EditUser - available roles:", roles);
      console.log("EditUser - rolesLoading:", rolesLoading);
      console.log("EditUser - current form roleId:", form.getValues("roleId"));
      console.log("EditUser - form values:", form.getValues());
    }
  }, [open, user, roles, rolesLoading, form]);

  // Handle dialog close - prevent closing if updating
  const handleOpenChange = (newOpen: boolean) => {
    if (isUpdating) {
      // Don't allow closing while updating
      return;
    }
    setOpen(newOpen);
    if (!newOpen) {
      // Reset form when closing
      form.reset();
    }
  };

  const onSubmit = async (data: UpdateUserFormData) => {
    try {
      console.log("EditUser - Submitting form data:", data);

      // Update user
      const payload = {
        ...data,
        joinDate: data.joinDate
          ? formatDateToYYYYMMDD(data.joinDate)
          : undefined,
      };

      const userId =
        "userId" in user ? (user.userId as string) : (user.id as string);
      console.log("EditUser - Using user ID:", userId);

      await updateUser({ id: userId, data: payload });

      // Only close and reset on success
      setOpen(false);
      form.reset();
    } catch (error) {
      // Error is handled by the mutation, don't close popup
      console.error("Failed to update user:", error);
    }
  };

  // Helper function to format date as YYYY-MM-DD without timezone issues
  const formatDateToYYYYMMDD = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-semibold text-foreground">
            Edit User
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
                      Full Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter full name"
                        {...field}
                        className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                        disabled={isUpdating}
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
                      Email Address
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="email"
                        placeholder="Enter email address"
                        {...field}
                        className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                        disabled={isUpdating}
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
                        placeholder="Enter phone number"
                        {...field}
                        className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                        disabled={isUpdating}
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
                      Department
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter department"
                        {...field}
                        className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground placeholder:text-[#989898] dark:placeholder:text-muted-foreground"
                        disabled={isUpdating}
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
                      Join Date
                    </FormLabel>
                    <FormControl>
                      <ClientOnly>
                        <DatePicker
                          date={field.value}
                          onDateChange={field.onChange}
                          placeholder="Select join date"
                          className="w-full text-[#333] dark:text-foreground"
                          disabled={isUpdating}
                        />
                      </ClientOnly>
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
                      Role
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isUpdating || rolesLoading}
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

              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                      Status
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      disabled={isUpdating}
                    >
                      <FormControl>
                        <SelectTrigger className="w-full border-[#E4E4E4] dark:border-border text-[#333] dark:text-foreground">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Organization Selection - Only for Super Admin */}
              {isCurrentUserSuperAdmin && (
                <FormField
                  control={form.control}
                  name="organizationId"
                  render={({ field }) => (
                    <FormItem className="w-full">
                      <FormLabel className="text-sm font-medium text-[#333] dark:text-foreground">
                        Organization
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                        disabled={organizationsLoading || isUpdating}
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
                disabled={isUpdating}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-[#0C5FED] hover:bg-[#0C5FED]/90 text-white"
                disabled={isUpdating}
              >
                {isUpdating ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  "Update User"
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
