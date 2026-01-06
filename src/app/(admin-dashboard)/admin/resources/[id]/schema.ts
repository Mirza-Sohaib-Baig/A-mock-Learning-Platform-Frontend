import * as z from "zod";

// Edit schema - files are optional (only required if replacing)
export const editResourceSchema = z.object({
  title: z.string().min(2, "Resource title must be at least 2 characters").max(255, "Resource title must be less than 255 characters"),
  tagCategory: z.string().optional().or(z.undefined()),
  formatType: z.string().min(1, "Format type is required"),
  relatedCourse: z.string().optional(),
  content: z.string().optional(),
  organizationId: z.string().optional(),
  // Format-specific fields
  linkUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  // File attachments - all optional for editing (only needed if replacing)
  imageAttachments: z.array(z.instanceof(File)).optional(),
  pdfFile: z.instanceof(File).optional(),
  audioFile: z.instanceof(File).optional(),
  documentFile: z.instanceof(File).optional(),
  videoFile: z.instanceof(File).optional(),
}).superRefine((data, ctx) => {
  // Content is required for article format only if no existing content
  if (data.formatType === "article") {
    // Content is optional when editing (resource already has content)
    // Only validate if user is trying to set empty content
    if (data.content !== undefined && data.content.trim().length === 0) {
      // Remove HTML tags and check if there's actual text content
      const textContent = data.content.replace(/<[^>]*>/g, '').trim();
      if (textContent.length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Article content must contain actual text",
          path: ["content"],
        });
      }
    }
    return;
  }
  // Link format requires URL only if provided
  if (data.formatType === "link") {
    if (data.linkUrl !== undefined && data.linkUrl.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a valid URL",
        path: ["linkUrl"],
      });
    }
    return;
  }
  // Files are optional when editing - no validation needed
  // They're only required if user wants to replace the file
});

export type EditResourceFormData = z.infer<typeof editResourceSchema>; 