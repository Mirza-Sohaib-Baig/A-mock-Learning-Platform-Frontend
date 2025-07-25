import { create } from "zustand";

type CourseSidebarState = {
  isCollapsed: boolean;
  toggleSidebar: () => void;
};

export const useCourseSidebar = create<CourseSidebarState>((set) => ({
  isCollapsed: false,
  toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
}));
