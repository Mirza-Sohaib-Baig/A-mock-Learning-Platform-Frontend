"use client";

import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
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
import { useQueryClient } from "@tanstack/react-query";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";
import { usePermission } from "@/hooks/use-permission";

// User info schema with timezone for all users
const userInfoSchema = z.object({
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
  timezone: z.string().min(1, "Timezone is required"),
});

type UserInfoFormData = z.infer<typeof userInfoSchema>;

// Comprehensive timezone options
const timezoneOptions = [
  { value: "America/New_York", label: "Eastern Time (ET)" },
  { value: "America/Chicago", label: "Central Time (CT)" },
  { value: "America/Denver", label: "Mountain Time (MT)" },
  { value: "America/Phoenix", label: "Mountain Time - Arizona (MST)" },
  { value: "America/Los_Angeles", label: "Pacific Time (PT)" },
  { value: "America/Anchorage", label: "Alaska Time (AKT)" },
  { value: "Pacific/Honolulu", label: "Hawaii Time (HST)" },
  { value: "America/Toronto", label: "Eastern Time - Canada (ET)" },
  { value: "America/Vancouver", label: "Pacific Time - Canada (PT)" },
  { value: "Europe/London", label: "Greenwich Mean Time (GMT)" },
  { value: "Europe/Paris", label: "Central European Time (CET)" },
  { value: "Europe/Berlin", label: "Central European Time - Germany (CET)" },
  { value: "Europe/Madrid", label: "Central European Time - Spain (CET)" },
  { value: "Europe/Rome", label: "Central European Time - Italy (CET)" },
  { value: "Europe/Amsterdam", label: "Central European Time - Netherlands (CET)" },
  { value: "Asia/Tokyo", label: "Japan Standard Time (JST)" },
  { value: "Asia/Shanghai", label: "China Standard Time (CST)" },
  { value: "Asia/Hong_Kong", label: "Hong Kong Time (HKT)" },
  { value: "Asia/Singapore", label: "Singapore Time (SGT)" },
  { value: "Asia/Dubai", label: "Gulf Standard Time (GST)" },
  { value: "Asia/Kolkata", label: "India Standard Time (IST)" },
  { value: "Australia/Sydney", label: "Australian Eastern Time (AET)" },
  { value: "Australia/Melbourne", label: "Australian Eastern Time - Melbourne (AET)" },
  { value: "America/Sao_Paulo", label: "Brasilia Time (BRT)" },
  { value: "America/Mexico_City", label: "Central Time - Mexico (CST)" },
];

export function AccountInfoModal() {
  const [open, setOpen] = useState(false);
  const user = useUser((state) => state.user);
  const { fetchUser } = useAuth();
  const queryClient = useQueryClient();
  const { canEdit } = usePermission("User", "Profile");

  // Check if user is admin (for display purposes only)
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
    resolver: zodResolver(userInfoSchema),
    defaultValues: {
      email: "",
      username: "",
      phoneNumber: "",
      timezone: "America/New_York", // Default timezone for all users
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
        timezone: profile.timezone || "America/New_York",
      });
    }
  }, [profile, form, isAdmin, open]);

  const onSubmit = async (data: UserInfoFormData) => {
    try {
      // Check if timezone actually changed
      const currentProfileTimezone = profile?.timezone || null;
      const newTimezone = data.timezone;
      const timezoneChanged = currentProfileTimezone !== newTimezone;
      
      const updateData: UpdateProfileRequest = {
        username: data.username,
        phone: data.phoneNumber,
        timezone: data.timezone,
        // Email is disabled - not included in update
      };

      const updatedProfile = await updateProfileMutation.mutateAsync(updateData);
      
      // Sync timezone to localStorage if it was updated
      if (updateData.timezone && typeof window !== "undefined") {
        localStorage.setItem("user_timezone", updateData.timezone);
      }
      
      // Refetch user data to update username in the user state
      const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
      if (token) {
        await fetchUser(token);
      }
      
      // If timezone was updated, invalidate all queries to refetch with new timezone
      if (timezoneChanged && updateData.timezone) {
        // Ensure localStorage is updated immediately
        if (typeof window !== "undefined") {
          localStorage.setItem("user_timezone", updateData.timezone);
        }
        
        // Invalidate date-related queries (non-blocking - they'll refetch when components mount)
        // Backend reads timezone from profile immediately, so no need to wait
        queryClient.invalidateQueries({ queryKey: ["events"] });
        queryClient.invalidateQueries({ queryKey: ["upcoming-exams"] });
        queryClient.invalidateQueries({ queryKey: ["exams"] });
        queryClient.invalidateQueries({ queryKey: ["bookings"] });
        
        // Profile query is already refetched above, so no need to invalidate it again
        // If times don't update, user can manually refresh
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
    if (!canEdit) return null;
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
    if (!canEdit) return null;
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
      {canEdit && (
        <DialogTrigger asChild>
          <Button variant="ghost">
            <Pencil /> Edit
          </Button>
        </DialogTrigger>
      )}
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Edit Account Information</DialogTitle>
          <DialogDescription>
            Update your account details including username, phone number, and timezone preference.
          </DialogDescription>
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

            <FormField
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Preferred Timezone</FormLabel>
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
                  <p className="text-xs text-muted-foreground">
                    All dates and times will be displayed in your preferred timezone.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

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
