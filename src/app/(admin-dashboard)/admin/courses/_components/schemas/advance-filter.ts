import * as z from "zod";

export const advanceFilterSchema = z.object({
  category: z.string().optional(),
  level: z.string().optional(),
  duration: z.string().optional(),
  instructor: z.string().optional(),
  status: z.string().optional(),
  enrollmentRange: z.string().optional(),
  tags: z.string().optional(),
  type: z.string().optional(),
});

export type AdvanceFilterFormData = z.infer<typeof advanceFilterSchema>;

// Options for dropdown fields
export const categoryOptions = [
  { value: "programming", label: "Programming" },
  { value: "data-science", label: "Data Science" },
  { value: "web-development", label: "Web Development" },
  { value: "mobile-development", label: "Mobile Development" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "artificial-intelligence", label: "Artificial Intelligence" },
  { value: "digital-marketing", label: "Digital Marketing" },
];

export const levelOptions = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
  { value: "expert", label: "Expert" },
];

export const durationOptions = [
  { value: "1-4-weeks", label: "1-4 weeks" },
  { value: "1-3-months", label: "1-3 months" },
  { value: "3-6-months", label: "3-6 months" },
  { value: "6-months-plus", label: "6+ months" },
];

export const instructorOptions = [
  { value: "jessica-taylor", label: "Jessica Taylor" },
  { value: "maria-thompson", label: "Maria Thompson" },
  { value: "daniel-martinez", label: "Daniel Martinez" },
  { value: "james-smith", label: "James Smith" },
  { value: "michael-brown", label: "Michael Brown" },
  { value: "laura-garcia", label: "Laura Garcia" },
  { value: "david-lee", label: "David Lee" },
  { value: "alex-johnson", label: "Alex Johnson" },
  { value: "emily-davis", label: "Emily Davis" },
  { value: "sarah-wilson", label: "Sarah Wilson" },
];

export const statusOptions = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
  { value: "coming-soon", label: "Coming Soon" },
];

export const enrollmentRangeOptions = [
  { value: "0-10", label: "0-10 students" },
  { value: "11-50", label: "11-50 students" },
  { value: "51-100", label: "51-100 students" },
  { value: "100-plus", label: "100+ students" },
];

export const tagsOptions = [
  { value: "python", label: "Python" },
  { value: "javascript", label: "JavaScript" },
  { value: "react", label: "React" },
  { value: "pandas", label: "Pandas" },
  { value: "numpy", label: "NumPy" },
  { value: "matplotlib", label: "Matplotlib" },
  { value: "html", label: "HTML" },
  { value: "css", label: "CSS" },
  { value: "responsive-design", label: "Responsive Design" },
  { value: "full-stack", label: "Full Stack" },
  { value: "hackathon", label: "Hackathon" },
];

export const typeOptions = [
  { value: "self-paced", label: "Self-paced" },
  { value: "instructor-led", label: "Instructor-led" },
];
