import * as z from "zod";

export const createUserSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email({ message: "Please enter a valid email address" }),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  department: z.string().min(1, "Department is required"),
  joinDate: z.date(),
  roleId: z.string().min(1, "Please select a role"),
  assignedTier: z.string().min(1, "Please select a tier"),
  organizationId: z.string().optional(),  // For super admin to associate user with organization
});

export const updateUserSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email({ message: "Please enter a valid email address" }),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  department: z.string().min(1, "Department is required"),
  joinDate: z.date(),
  roleId: z.string().min(1, "Please select a role"),
  status: z.enum(["active", "inactive"]),
  organizationId: z.string().optional(),  // For super admin to associate user with organization
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;
export type UpdateUserFormData = z.infer<typeof updateUserSchema>;
