import { create } from "zustand";


export interface ContentItem {
  id: string;
  type: "reading" | "video" | "assignment" | "exam";
  title: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  active: boolean;
}

export interface Lesson {
  id: string;
  title: string;
  items: ContentItem[];
  expanded: boolean;
}

export interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
  expanded: boolean;
}

interface CourseContentState {
  courseId: string;
  courseTitle: string;
  courseContent: Module[];
  lesson: Lesson | null;
  currentLessonIndex: number;
  setCourseContent: (courseContent: Module[]) => void;
  setLesson: (lesson: Lesson) => void;
  setCourseId: (courseId: string) => void;
  setCourseTitle: (courseTitle: string) => void;
  setCurrentLessonIndex: (currentLessonIndex: number) => void;
}

export const useCourseContentState = create<CourseContentState>((set) => ({
  courseContent: [],
  courseId: "",
  courseTitle: "",
  lesson: null,
  currentLessonIndex: 0,
  setCourseContent: (courseContent) => set({ courseContent }),
  setCourseId: (courseId) => set({ courseId }),
  setCourseTitle: (courseTitle) => set({ courseTitle }),
  setLesson: (lesson) => set({ lesson: lesson }),
  setCurrentLessonIndex: (currentLessonIndex) => set({ currentLessonIndex }),
}));