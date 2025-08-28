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
import { useProfile, useUpdateProfile } from "@/hooks/use-profile";
import { UpdateProfileRequest } from "@/types/profile";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

// Zod validation schema
const profileInfoSchema = z.object({
  linkedinUrl: z.union([
    z.literal(""),
    z.string().url("Please enter a valid URL"),
  ]),
  websiteUrl: z.union([
    z.literal(""),
    z.string().url("Please enter a valid URL"),
  ]),
  portfolioUrl: z.union([
    z.literal(""),
    z.string().url("Please enter a valid URL"),
  ]),
});

type UserInfoFormData = z.infer<typeof profileInfoSchema>;

export function ProfileInfoModal() {
  const [open, setOpen] = useState(false);

  // Profile API hooks
  const {
    data: profile,
    isLoading: profileLoading,
    error: profileError,
  } = useProfile();
  const updateProfileMutation = useUpdateProfile();

  const form = useForm<UserInfoFormData>({
    resolver: zodResolver(profileInfoSchema),
    defaultValues: {
      linkedinUrl: profile?.linkedinUrl || "",
      websiteUrl: profile?.websiteUrl || "",
      portfolioUrl: profile?.portfolioUrl || "",
    },
  });

  // Update form when profile data loads
  useEffect(() => {
    if (profile) {
      form.reset({
        linkedinUrl: profile.linkedinUrl || "",
        websiteUrl: profile.websiteUrl || "",
        portfolioUrl: profile.portfolioUrl || "",
      });
    }
  }, [profile, form]);

  const onSubmit = async (data: UserInfoFormData) => {
    try {
      const updateData: UpdateProfileRequest = {
        linkedinUrl: data.linkedinUrl,
        websiteUrl: data.websiteUrl,
        portfolioUrl: data.portfolioUrl,
      };

      await updateProfileMutation.mutateAsync(updateData);
      toast.success("Profile information updated successfully!");
      setOpen(false);
    } catch (error: any) {
      console.error("Error updating account info:", error);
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
    <Dialog open={open} onOpenChange={setOpen}>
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
              name="linkedinUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>LinkedIn URL</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your LinkedIn URL" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="websiteUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Website URL</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter your website URL" {...field} />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    Website URL must be unique across the platform.
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="portfolioUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Portfolio URL</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter your portfolio URL"
                      type="tel"
                      {...field}
                    />
                  </FormControl>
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
