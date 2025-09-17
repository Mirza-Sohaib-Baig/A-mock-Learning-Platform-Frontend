import * as z from "zod";

export const createResourceSchema = z.object({
  title: z.string().min(2, "Resource title must be at least 2 characters").max(255, "Resource title must be less than 255 characters"),
  tagCategory: z.string().optional().or(z.undefined()),
  formatType: z.string().min(1, "Format type is required"),
  relatedCourse: z.string().min(1, "Related course is required"),
  content: z.string()
    .min(1, "Resource content is required")
    .refine((val) => {
      // Remove HTML tags and check if there's actual text content
      const textContent = val.replace(/<[^>]*>/g, '').trim();
      return textContent.length > 0;
    }, "Resource content must contain actual text"),
  imageAttachments: z.array(z.instanceof(File)).optional(),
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
