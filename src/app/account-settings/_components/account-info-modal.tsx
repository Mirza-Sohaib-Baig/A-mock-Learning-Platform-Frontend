"use client";

import { Button } from "@/components/ui/button";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { useUser } from "@/hooks/use-user";
import { useAuth } from "@/hooks/use-auth";
import { UpdateProfileRequest } from "@/types/profile";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

// Base schema without timezone
const baseUserInfoSchema = z.object({
  email: z
    .string()
    .min(1, "Email is required")
    .email("Please enter a valid email address"),
  username: z
    .string()
    .min(3, "Username must be at least 3 characters")
    .max(20, "Username must not exceed 20 characters")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Username can only contain letters, numbers, and underscores"
    ),
  phoneNumber: z.string().min(1, "Phone number is required"),
});

// Schema with timezone for admin users
const adminUserInfoSchema = baseUserInfoSchema.extend({
  timezone: z.string().min(1, "Timezone is required"),
});

type BaseUserInfoFormData = z.infer<typeof baseUserInfoSchema>;
type AdminUserInfoFormData = z.infer<typeof adminUserInfoSchema>;
type UserInfoFormData = BaseUserInfoFormData | AdminUserInfoFormData;

// Popular timezone options
const timezoneOptions = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
];

export function AccountInfoModal() {
  const [open, setOpen] = useState(false);
  const user = useUser((state) => state.user);
  const { fetchUser } = useAuth();

  // Check if user is admin
  const learnerRoles = ["Learner", "Student", "learner", "student"];
  const isAdmin = user ? !learnerRoles.some(role => user.roles.includes(role)) : false;

  // Profile API hooks
  const {
    data: profile,
    isLoading: profileLoading,
    error: profileError,
  } = useProfile();
  const updateProfileMutation = useUpdateProfile();

  const form = useForm<UserInfoFormData>({
    resolver: zodResolver(isAdmin ? adminUserInfoSchema : baseUserInfoSchema),
    defaultValues: {
      email: "",
      username: "",
      phoneNumber: "",
      ...(isAdmin && { timezone: "America/New_York" }),
    },
  });

  // Update form when profile data loads or modal opens
  useEffect(() => {
    if (profile && open) {
      // Derive username - check user.username first (backend returns it here), then profile.username (backwards compat)
      const derivedUsername =
        profile.user.username ||
        profile.username ||
        `${profile.user.firstName?.toLowerCase() || ""}${
          profile.user.lastName?.toLowerCase() || ""
        }`.replace(/\s+/g, "");

      form.reset({
        email: profile.user.email || "",
        username: derivedUsername,
        phoneNumber: profile.phone || "",
        ...(isAdmin && { timezone: (profile as any).timezone || "America/New_York" }),
      });
    }
  }, [profile, form, isAdmin, open]);

  const onSubmit = async (data: UserInfoFormData) => {
    try {
      const updateData: UpdateProfileRequest = {
        username: data.username,
        phone: data.phoneNumber,
        // Email is disabled - not included in update
        ...(isAdmin && { timezone: (data as AdminUserInfoFormData).timezone }),
      };

      const updatedProfile = await updateProfileMutation.mutateAsync(updateData);
      
      // Debug logging
      console.log("Account Info Modal - Profile updated:", {
        requestData: updateData,
        responseData: updatedProfile,
        usernameInUser: updatedProfile?.user?.username,
        usernameInProfile: updatedProfile?.username,
      });
      
      // Refetch user data to update username in the user state
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      if (token) {
        await fetchUser(token);
      }
      
      toast.success("Account information updated successfully!");
      setOpen(false);
    } catch (error: any) {
      console.error("Error updating account info:", error);

      // Handle specific error cases
      const errorMessage = error?.response?.data?.message || error?.message || "";
      
      if (error?.response?.status === 409) {
        // Conflict - username already in use
        if (errorMessage.toLowerCase().includes("username")) {
          form.setError("username", {
            type: "server",
            message: "Username already taken. Please choose a different one.",
          });
          toast.error("Username already taken");
        } else {
          toast.error(errorMessage || "Username already in use");
        }
      } else if (error?.response?.status === 400) {
        // Bad request - validation error
        toast.error(errorMessage || "Invalid input. Please check your username.");
      } else {
        toast.error(errorMessage || "Failed to update account information. Please try again.");
      }
    }
  };

  // Show loading state if profile is loading
  if (profileLoading) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button variant="ghost" disabled>
            <Pencil /> Edit
          </Button>
        </DialogTrigger>
      </Dialog>
    );
  }

  // Show error state if profile failed to load
  if (profileError) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          <Button
            variant="ghost"
            onClick={() => toast.error("Unable to load profile data")}
          >
            <Pencil /> Edit
          </Button>
        </DialogTrigger>
      </Dialog>
    );
  }

  return (
    <Dialog 
      open={open} 
      onOpenChange={(newOpen) => {
        setOpen(newOpen);
        if (!newOpen) {
          // Reset form when closing
          form.reset();
        }
      }}
    >
      <DialogTrigger asChild>
        <Button variant="ghost">
          <Pencil /> Edit
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Account Information</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter your email address"
                      type="email"
                      disabled
                      readOnly
                      {...field}
                      className="bg-muted cursor-not-allowed"
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Email cannot be changed at this time.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Username</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your username" {...field} />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Username must be unique across the platform.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter your phone number (e.g., +1234567890)"
                      type="tel"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Timezone field - Only show for admin users */}
            {isAdmin && (
              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Timezone</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="w-full">
                          <SelectValue placeholder="Select your timezone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {timezoneOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={updateProfileMutation.isPending}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateProfileMutation.isPending}>
                {updateProfileMutation.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
