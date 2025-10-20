import { Menu } from "@/types/menues";
import { create } from "zustand";

type SidebarState = {
  menues: Menu[];
  isCollapsed: boolean;
  isProfileMode: boolean;
  isImportMode: boolean;
  originalMenues: Menu[];
  toggleSidebar: () => void;
  setMenues: (menues: SidebarState["menues"]) => void;
  setProfileMode: (isProfileMode: boolean) => void;
  setImportMode: (isImportMode: boolean) => void;
};

export const useSidebar = create<SidebarState>((set, get) => ({
  menues: [],
  isCollapsed: false,
  isProfileMode: false,
  isImportMode: false,
  originalMenues: [],
  toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
  setMenues: (menues: SidebarState["menues"]) => {
    const { isProfileMode, isImportMode } = get();
    set({ 
      menues: (isProfileMode || isImportMode) ? get().menues : menues,
      originalMenues: menues 
    });
  },
  setProfileMode: (isProfileMode: boolean) => {
    const { originalMenues } = get();
    if (isProfileMode) {
      // Set profile-specific menus (icons will be added in the component)
      const profileMenues: Menu[] = [
        {
          name: "Back to Home",
          path: "/home",
        },
        {
          name: "Profile", 
          path: "/profile",
        }
      ];
      set({ isProfileMode: true, isImportMode: false, menues: profileMenues });
    } else {
      // Restore original menus
      set({ isProfileMode: false, menues: originalMenues });
    }
  },
  setImportMode: (isImportMode: boolean) => {
    const { originalMenues } = get();
    if (isImportMode) {
      // Set import-specific menus
      const importMenues: Menu[] = [
        {
          name: "Back to Courses",
          path: "/admin/courses",
        }
      ];
      set({ isImportMode: true, isProfileMode: false, menues: importMenues });
    } else {
      // Restore original menus
      set({ isImportMode: false, menues: originalMenues });
    }
  },
}));
