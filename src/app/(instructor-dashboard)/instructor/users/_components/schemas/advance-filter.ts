import * as z from "zod";

export const advanceFilterSchema = z.object({
  fieldOfStudy: z.string().optional(),
  certificate: z.string().optional(),
  trainingType: z.string().optional(),
  skills: z.string().optional(),
  enrolledCourses: z.string().optional(),
  employmentStatus: z.string().optional(),
  specializations: z.string().optional(),
});

export type AdvanceFilterFormData = z.infer<typeof advanceFilterSchema>;

// Options for dropdown fields
export const fieldOfStudyOptions = [
  { value: "computer-science", label: "Computer Science" },
  { value: "instructor", label: "Instructor" },
  { value: "business-administration", label: "Business Administration" },
  { value: "data-science", label: "Data Science" },
  { value: "engineering", label: "Engineering" },
];

export const certificateOptions = [
  { value: "no-certificate", label: "No Certificate" },
  { value: "course-completion", label: "Course Completion" },
  {
    value: "industry-recognized",
    label: "Industry-recognized (e.g., AWS, Microsoft, Google)",
  },
  { value: "diploma", label: "Diploma" },
];

export const trainingTypeOptions = [
  { value: "self-paced", label: "Self-paced" },
  { value: "instructor-led", label: "Instructor-led" },
  { value: "hybrid", label: "Hybrid" },
  { value: "bootcamp", label: "Bootcamp" },
];

export const skillsOptions = [
  { value: "communication", label: "Communication" },
  { value: "programming", label: "Programming (Python, Java, etc.)" },
  { value: "data-analysis", label: "Data Analysis" },
  { value: "project-management", label: "Project Management" },
  { value: "fundamentals-python", label: "Fundamentals of Python" },
  { value: "ai-introduction", label: "AI Introduction" },
  { value: "programming-data-structure", label: "Programming Data Structure" },
  { value: "advertising", label: "Advertising" },
];

export const employmentStatusOptions = [
  { value: "employed-full-time", label: "Employed Full-Time" },
  { value: "employed-part-time", label: "Employed Part-Time" },
  { value: "unemployed", label: "Unemployed" },
];

export const specializationsOptions = [
  { value: "artificial-intelligence", label: "Artificial Intelligence" },
  { value: "digital-marketing", label: "Digital Marketing" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "human-resource-management", label: "Human Resource Management" },
];

