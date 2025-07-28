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
  { value: "programming", label: "Programming" },
  { value: "data-science", label: "Data Science" },
  { value: "web-development", label: "Web Development" },
  { value: "mobile-development", label: "Mobile Development" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "artificial-intelligence", label: "Artificial Intelligence" },
  { value: "digital-marketing", label: "Digital Marketing" },
  { value: "business", label: "Business" },
  { value: "design", label: "Design" },
];

export const formatTypeOptions = [
  { value: "article", label: "Article" },
  { value: "video", label: "Video" },
  { value: "pdf", label: "PDF" },
  { value: "presentation", label: "Presentation" },
  { value: "tutorial", label: "Tutorial" },
  { value: "documentation", label: "Documentation" },
  { value: "case-study", label: "Case Study" },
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
