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
import { useUser } from "@/hooks/use-user";
import { useUsers } from "@/hooks/use-users";
import { isSuperadminRole, getUserOrganizationIds } from "@/lib/role-utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { CreateUserFormData, getCreateUserSchema } from "./schemas/create-user";
import { UserFormFields } from "./user-form";

interface CreateNewUserProps {
  children: React.ReactNode;
}

export function CreateNewUser({ children }: CreateNewUserProps) {
  const [open, setOpen] = useState(false);
  const { createUser, isCreating } = useUsers();
  const [showPassword, setShowPassword] = useState(false);
  const currentUser = useUser((state) => state.user);

  // Check if current user is super admin
  const isCurrentUserSuperAdmin = currentUser && isSuperadminRole(currentUser.roles);

  // Get current user's organization ID (for non-superadmin users)
  const userOrganizationIds = currentUser ? getUserOrganizationIds(currentUser) : [];
  const userOrganizationId = userOrganizationIds.length > 0 ? userOrganizationIds[0] : "";

  const schema = useMemo(
    () => getCreateUserSchema(!!isCurrentUserSuperAdmin),
    [isCurrentUserSuperAdmin]
  );

  const form = useForm<CreateUserFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      password: "",
      roleIds: [],
      organizationId: isCurrentUserSuperAdmin ? "" : userOrganizationId, // Set organization ID for non-superadmin users
    },
  });

  // Update organization ID when user changes (for non-superadmin)
  useEffect(() => {
    if (!isCurrentUserSuperAdmin && userOrganizationId) {
      form.setValue("organizationId", userOrganizationId);
    }
  }, [isCurrentUserSuperAdmin, userOrganizationId, form]);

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
    const payload: any = {
      ...data,
    };

    // Remove department and joinDate from payload if they exist
    delete payload.department;
    delete payload.joinDate;

    // Remove phoneNumber if it's empty (since it's optional now)
    if (!payload.phoneNumber || payload.phoneNumber.trim() === "") {
      delete payload.phoneNumber;
    }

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
            <UserFormFields
              form={form}
              mode="create"
              isSubmitting={isCreating}
              showPassword={showPassword}
              setShowPassword={setShowPassword}
              open={open}
            />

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
