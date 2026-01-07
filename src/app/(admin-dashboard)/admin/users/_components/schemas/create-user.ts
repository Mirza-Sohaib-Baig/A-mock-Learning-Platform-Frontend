import * as z from "zod";

const PHONE_ALLOWED_CHARS = /^[0-9+\-() ]+$/;
const digitsOnly = (value: string) => value.replace(/\D/g, "");

const baseCreateUserSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .max(50, "Email must be at most 50 characters")
    .email({ message: "Please enter a valid email address" }),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .refine((v) => PHONE_ALLOWED_CHARS.test(v), "Only numbers and + - ( ) are allowed")
    .refine((v) => digitsOnly(v).length >= 10, "Phone number must be at least 10 digits"),
  department: z.string().min(1, "Department is required"),
  joinDate: z.date(),
  roleIds: z.array(z.string()).min(1, "Please select at least one role"),
  assignedTier: z.string().min(1, "Please select a tier"),
  // Optional by default. For superadmin we enforce required via schema variant.
  organizationId: z.string().optional(),
});

// Superadmin variant: organization MUST be selected (shows error even if other fields are invalid)
const superAdminCreateUserSchema = baseCreateUserSchema.extend({
  organizationId: z.string().min(1, "Please select an organization"),
});

export const getCreateUserSchema = (isSuperAdmin: boolean) =>
  isSuperAdmin ? superAdminCreateUserSchema : baseCreateUserSchema;

export const updateUserSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email({ message: "Please enter a valid email address" }),
  phoneNumber: z
    .string()
    .min(1, "Phone number is required")
    .refine((v) => PHONE_ALLOWED_CHARS.test(v), "Only numbers and + - ( ) are allowed")
    .refine((v) => digitsOnly(v).length >= 10, "Phone number must be at least 10 digits"),
  department: z.string().min(1, "Department is required"),
  joinDate: z.date(),
  roleIds: z.array(z.string()).min(1, "Please select at least one role"),
  status: z.enum(["active", "inactive"]),
  organizationId: z.string().optional(),  // For super admin to associate user with organization
});

// Type for form data - use base schema type since both variants have same shape
export type CreateUserFormData = z.infer<typeof baseCreateUserSchema>;
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
