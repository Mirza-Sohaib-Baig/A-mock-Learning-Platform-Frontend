import * as z from "zod";

export const advanceFilterSchema = z.object({
  name: z.string().optional(),
  role: z.string().optional(),
  joinDateFrom: z.string().optional(),
  joinDateTo: z.string().optional(),
  organizationId: z.string().optional(),
  phoneNumber: z.string().optional(),
  employmentStatus: z.string().optional(),
  status: z.string().optional(),
});

export type AdvanceFilterFormData = z.infer<typeof advanceFilterSchema>;

// Options for dropdown fields
export const employmentStatusOptions = [
  { value: "employed-full-time", label: "Employed Full-Time" },
  { value: "employed-part-time", label: "Employed Part-Time" },
  { value: "unemployed", label: "Unemployed" },
];

export const statusOptions = [
  { value: "all", label: "All" },
  { value: "Active", label: "Active" },
  { value: "Inactive", label: "Inactive" },
];
