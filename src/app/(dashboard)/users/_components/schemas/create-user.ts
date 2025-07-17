import * as z from "zod";

export const createUserSchema = z.object({
  fullName: z.string().min(2, "Full name must be at least 2 characters"),
  email: z
    .string()
    .min(1, "Email is required")
    .email({ message: "Please enter a valid email address" }),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  domain: z.string().min(1, "Please select a domain"),
  joinDate: z.date(),
  role: z
    .enum(["Admin", "Instructor", "Learner"])
    .refine((val) => val !== undefined, {
      message: "Please select a role",
    }),
});

export type CreateUserFormData = z.infer<typeof createUserSchema>;
