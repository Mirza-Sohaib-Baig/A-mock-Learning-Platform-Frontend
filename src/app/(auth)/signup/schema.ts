import * as z from "zod";

export const signupSchema = z
  .object({
    fullName: z.string().min(1, "Full name is required."),
    email: z
      .string()
      .email("Invalid email address")
      .min(1, "Email is required."),
    username: z.string().min(1, "Username is required."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters long."),
    confirmPassword: z.string().min(1, "Confirm password is required."),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
  });

export type SignupFormData = z.infer<typeof signupSchema>;
