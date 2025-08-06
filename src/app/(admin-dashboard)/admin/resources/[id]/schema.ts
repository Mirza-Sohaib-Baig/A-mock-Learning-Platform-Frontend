import * as z from "zod";

export const editResourceSchema = z.object({
  title: z.string().min(2, "Resource title must be at least 2 characters").max(255, "Resource title must be less than 255 characters"),
  tagCategory: z.string().min(1, "Tag category is required"),
  formatType: z.string().min(1, "Format type is required"),
  relatedCourse: z.string().optional(),
  content: z.string().min(1, "Resource content is required"),
  imageAttachments: z.array(z.instanceof(File)).optional(),
});

export type EditResourceFormData = z.infer<typeof editResourceSchema>; 