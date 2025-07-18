export interface CourseLesson {
  title: string;
  content?: string;
  objectives?: string[];
}

export interface CourseModule {
  title: string;
  description?: string;
  lessons: CourseLesson[];
}

export interface StructuredContent {
  type: "course_outline" | "module" | "lesson";
  title: string;
  description?: string;
  duration?: string;
  audience?: string;
  prerequisites?: string[];
  modules?: CourseModule[];
  lessons?: CourseLesson[];
  assignments?: string[];
}
