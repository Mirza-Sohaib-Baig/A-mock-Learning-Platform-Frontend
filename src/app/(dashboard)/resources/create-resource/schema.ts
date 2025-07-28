import * as z from "zod";

export const createResourceSchema = z.object({
  title: z.string().min(1, "Resource title is required"),
  tagCategory: z.string().min(1, "Tag category is required"),
  formatType: z.string().min(1, "Format type is required"),
  relatedCourse: z.string().optional(),
  content: z.string().min(1, "Resource content is required"),
  imageAttachments: z.array(z.string()).optional(),
});

export type CreateResourceFormData = z.infer<typeof createResourceSchema>;

// Options for dropdown fields
export const tagCategoryOptions = [
  { value: "technology", label: "Technology" },
  { value: "science", label: "Science" },
  { value: "business", label: "Business" },
  { value: "marketing", label: "Marketing" },
  { value: "design", label: "Design" },
];

export const formatTypeOptions = [
  { value: "article", label: "Article" },
  { value: "brochure", label: "Brochure" },
  { value: "document", label: "Document" },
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
