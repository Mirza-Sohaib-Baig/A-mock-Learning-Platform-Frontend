"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form } from "@/components/ui/form";
import { useUsers } from "@/hooks/use-users";
import { User } from "@/types/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { UpdateUserFormData, updateUserSchema } from "./schemas/create-user";
import { UserFormFields } from "./user-form";

interface EditUserProps {
  children?: React.ReactNode;
  user: User;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function EditUser({
  children,
  user,
  open: externalOpen,
  onOpenChange: externalOnOpenChange,
}: EditUserProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const { updateUser, isUpdating } = useUsers();

  // Use external state if provided, otherwise use internal state
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = externalOnOpenChange || setInternalOpen;

  const form = useForm<UpdateUserFormData>({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      roleIds: [],
      organizationId: "",
    },
  });

  // Reset form when user data changes
  useEffect(() => {
    if (user && open) {
      console.log("EditUser - Resetting form with user data:", user);

      // Extract firstName and lastName separately
      // If fullName exists, try to split it (fallback)
      let firstName = user?.firstName || "";
      let lastName = user?.lastName || "";

      // If firstName/lastName are not available but fullName is, try to split it
      if (!firstName && !lastName && (user?.fullName || user?.name)) {
        const fullName = user?.fullName || user?.name || "";
        const nameParts = fullName.trim().split(/\s+/);
        if (nameParts.length > 0) {
          firstName = nameParts[0];
          lastName = nameParts.slice(1).join(" ") || "";
        }
      }

      // Determine roleIds from various possible sources
      let roleIds: string[] = [];

      // If roles array is available, use it (preferred - supports multiple roles)
      if (user?.roles && user.roles.length > 0) {
        roleIds = user.roles.map((role) => role.id).filter((id): id is string => !!id);
        console.log("EditUser - Found roleIds from roles array:", roleIds);
      }
      // Fallback to single roleId if roles array is not available
      else if (user?.roleId) {
        roleIds = [user.roleId];
        console.log("EditUser - Using single roleId:", user.roleId);
      }

      // Get current organization ID from userOrganizations
      const currentOrganizationId = user?.userOrganizations && user.userOrganizations.length > 0
        ? user.userOrganizations[0].organizationId
        : "";

      const formData = {
        firstName: firstName,
        lastName: lastName,
        email: user?.email || "",
        phoneNumber: user?.phoneNumber || "",
        roleIds: roleIds,
        organizationId: currentOrganizationId,
      };

      console.log("EditUser - Form data to set:", formData);
      console.log(
        "EditUser - Role debugging - roleIds:",
        roleIds,
        "roleName:",
        user?.roleName,
        "roles array:",
        user?.roles
      );
      form.reset(formData);
    }
  }, [user, open, form]);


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

      const userId =
        "userId" in user ? (user.userId as string) : (user.id as string);
      console.log("EditUser - Using user ID:", userId);

      await updateUser({ id: userId, data });

      // Only close and reset on success
      setOpen(false);
      form.reset();
    } catch (error) {
      // Error is handled by the mutation, don't close popup
      console.error("Failed to update user:", error);
    }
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
            <UserFormFields
              form={form}
              mode="edit"
              isSubmitting={isUpdating}
              user={user}
              open={open}
            />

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
