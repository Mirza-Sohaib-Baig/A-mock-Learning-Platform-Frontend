import * as z from "zod";

export const createResourceSchema = z.object({
  title: z.string().min(2, "Resource title must be at least 2 characters").max(255, "Resource title must be less than 255 characters"),
  tagCategory: z.string().optional().or(z.undefined()),
  formatType: z.string().min(1, "Format type is required"),
  relatedCourse: z.string().min(1, "Related course is required"),
  content: z.string().optional(),
  organizationId: z.string().optional(), // Optional for super admin
  // Format-specific fields
  linkUrl: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  // File attachments
  imageAttachments: z.array(z.instanceof(File)).optional(),
  pdfFile: z.instanceof(File).optional(),
  audioFile: z.instanceof(File).optional(),
  documentFile: z.instanceof(File).optional(),
  videoFile: z.instanceof(File).optional(),
}).superRefine((data, ctx) => {
  // Content is required for article format
  if (data.formatType === "article") {
    if (!data.content || data.content.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Article format requires content",
        path: ["content"],
      });
      return;
    }
    // Remove HTML tags and check if there's actual text content
    const textContent = data.content.replace(/<[^>]*>/g, '').trim();
    if (textContent.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Article content must contain actual text",
        path: ["content"],
      });
    }
    return;
  }
  // Link format requires URL
  if (data.formatType === "link") {
    if (!data.linkUrl || data.linkUrl.trim().length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please enter a valid URL",
        path: ["linkUrl"],
      });
    }
    return;
  }
  // Video format requires file upload (all videos go through MUX)
  if (data.formatType === "video") {
    if (!data.videoFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload a video file",
        path: ["videoFile"],
      });
    }
    return;
  }
  // PDF format requires file
  if (data.formatType === "pdf") {
    if (!data.pdfFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload a PDF file",
        path: ["pdfFile"],
      });
    }
    return;
  }
  // Audio format requires file
  if (data.formatType === "audio") {
    if (!data.audioFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload an audio file",
        path: ["audioFile"],
      });
    }
    return;
  }
  // Document format requires file
  if (data.formatType === "document") {
    if (!data.documentFile) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload a document file",
        path: ["documentFile"],
      });
    }
    return;
  }
  // Image format requires images
  if (data.formatType === "image") {
    if (!data.imageAttachments || data.imageAttachments.length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Please upload at least one image",
        path: ["imageAttachments"],
      });
    }
    return;
  }
});

export type CreateResourceFormData = z.infer<typeof createResourceSchema>;

// These will be populated from the API
export const tagCategoryOptions = [
  { value: "technology", label: "Technology" },
  { value: "science", label: "Science" },
  { value: "business", label: "Business" },
  { value: "marketing", label: "Marketing" },
  { value: "design", label: "Design" },
];

export const formatTypeOptions = [
  { value: "article", label: "Article" },
  { value: "video", label: "Video" },
  { value: "pdf", label: "PDF" },
  { value: "document", label: "Document" },
  { value: "image", label: "Image" },
  { value: "audio", label: "Audio" },
  { value: "link", label: "Link" },
  { value: "other", label: "Other" },
];

export const relatedCourseOptions = [
  { value: "intro-to-programming", label: "Introduction to Programming" },
  { value: "web-development-fundamentals", label: "Web Development Fundamentals" },
  { value: "data-science-basics", label: "Data Science Basics" },
  { value: "advanced-javascript", label: "Advanced JavaScript" },
  { value: "react-masterclass", label: "React Masterclass" },
  { value: "python-for-beginners", label: "Python for Beginners" },
  { value: "machine-learning-101", label: "Machine Learning 101" },
  { value: "cybersecurity-essentials", label: "Cybersecurity Essentials" },
];
