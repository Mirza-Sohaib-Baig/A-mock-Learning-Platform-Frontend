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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { zodResolver } from "@hookform/resolvers/zod";
import { Pencil } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

// Zod validation schema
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
  timezone: z.string().min(1, "Please select a timezone"),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .regex(
      /^[\+]?[1-9][\d]{0,15}$/,
      "Please enter a valid phone number (e.g., +1234567890)"
    ),
});

type UserInfoFormData = z.infer<typeof userInfoSchema>;

// Common timezones for the select options
const timezones = [
  { value: "UTC-12", label: "UTC-12:00 (Baker Island)" },
  { value: "UTC-11", label: "UTC-11:00 (American Samoa)" },
  { value: "UTC-10", label: "UTC-10:00 (Hawaii)" },
  { value: "UTC-9", label: "UTC-09:00 (Alaska)" },
  { value: "UTC-8", label: "UTC-08:00 (Pacific Time)" },
  { value: "UTC-7", label: "UTC-07:00 (Mountain Time)" },
  { value: "UTC-6", label: "UTC-06:00 (Central Time)" },
  { value: "UTC-5", label: "UTC-05:00 (Eastern Time)" },
  { value: "UTC-4", label: "UTC-04:00 (Atlantic Time)" },
  { value: "UTC-3", label: "UTC-03:00 (Argentina)" },
  { value: "UTC-2", label: "UTC-02:00 (South Georgia)" },
  { value: "UTC-1", label: "UTC-01:00 (Azores)" },
  { value: "UTC+0", label: "UTC+00:00 (London)" },
  { value: "UTC+1", label: "UTC+01:00 (Paris, Berlin)" },
  { value: "UTC+2", label: "UTC+02:00 (Cairo)" },
  { value: "UTC+3", label: "UTC+03:00 (Moscow)" },
  { value: "UTC+4", label: "UTC+04:00 (Dubai)" },
  { value: "UTC+5", label: "UTC+05:00 (Karachi)" },
  { value: "UTC+5:30", label: "UTC+05:30 (India)" },
  { value: "UTC+6", label: "UTC+06:00 (Bangladesh)" },
  { value: "UTC+7", label: "UTC+07:00 (Bangkok)" },
  { value: "UTC+8", label: "UTC+08:00 (Singapore)" },
  { value: "UTC+9", label: "UTC+09:00 (Tokyo)" },
  { value: "UTC+10", label: "UTC+10:00 (Sydney)" },
  { value: "UTC+11", label: "UTC+11:00 (Solomon Islands)" },
  { value: "UTC+12", label: "UTC+12:00 (New Zealand)" },
];

interface AccountInfoModalProps {
  defaultValues: UserInfoFormData;
}

export function AccountInfoModal({
  defaultValues,
}: {
  defaultValues: UserInfoFormData;
}) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<UserInfoFormData>({
    resolver: zodResolver(userInfoSchema),
    defaultValues,
  });

  const onSubmit = async (data: UserInfoFormData) => {
    setIsSubmitting(true);
    try {
      // Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      console.log("Form submitted:", data);
      toast.success("Account information updated successfully!");
      setOpen(false);
      form.reset(data); // Reset form with the new values
    } catch (error) {
      console.error("Error updating account info:", error);
      toast.error("Failed to update account information. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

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
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Address</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter your email address"
                      type="email"
                      {...field}
                    />
                  </FormControl>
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
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="timezone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Timezone</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select your timezone" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent
                      maxHeight="200px"
                      showScrollTopButton={false}
                      showScrollBottomButton={false}
                    >
                      {timezones.map((timezone) => (
                        <SelectItem key={timezone.value} value={timezone.value}>
                          {timezone.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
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

            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
