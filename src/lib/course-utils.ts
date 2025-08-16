// Mock courses data - this would typically come from an API
const courses = [
  { value: "550e8400-e29b-41d4-a716-446655440000", label: "CS101 - Introduction to Computer Science" },
  { value: "550e8400-e29b-41d4-a716-446655440001", label: "CS201 - Data Structures" },
  { value: "550e8400-e29b-41d4-a716-446655440002", label: "CS301 - Algorithms" },
  { value: "550e8400-e29b-41d4-a716-446655440003", label: "CS401 - Software Engineering" },
];

export function getCourseName(courseId: string): string {
  const course = courses.find(c => c.value === courseId);
  return course ? course.label : "Unknown Course";
}

export function getCourseInfo(courseId: string): { name: string; id: string } | null {
  const course = courses.find(c => c.value === courseId);
  if (!course) return null;
  
  return {
    name: course.label,
    id: course.value
  };
} 