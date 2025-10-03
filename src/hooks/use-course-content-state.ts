import { ContentItem } from "@/app/course-content/_components/course-content-sidebar";
import { Manifest } from "@/services/course-detail-service";
import { create } from "zustand";

interface CourseContentState {
  courseId: string;
  courseTitle: string;
  activeFileIndex: number;
  activeFile: ContentItem | null;
  // sidebar related state of the content
  courseContent: Manifest | null;
  setCourseContent: (courseContent: Manifest | null) => void;
  setCourseId: (courseId: string) => void;
  setCourseTitle: (courseTitle: string) => void;
  setActiveFileIndex: (activeFileIndex: number) => void;
  setActiveFile: (activeFile: ContentItem | null) => void;
}

export const useCourseContentState = create<CourseContentState>((set) => ({
  courseContent: null,
  courseId: "",
  courseTitle: "",
  activeFileIndex: -1, // Use -1 to indicate no file selected initially
  activeFile: null,
  setCourseContent: (courseContent) => set({ courseContent }),
  setCourseId: (courseId) => set({ courseId }),
  setCourseTitle: (courseTitle) => set({ courseTitle }),
  setActiveFileIndex: (activeFileIndex) => set({ activeFileIndex }),
  setActiveFile: (activeFile) => set({ activeFile }),
}));