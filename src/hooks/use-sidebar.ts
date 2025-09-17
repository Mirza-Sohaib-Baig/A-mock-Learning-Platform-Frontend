import { Menu } from "@/types/menues";
import { create } from "zustand";

type SidebarState = {
  menues: Menu[];
  isCollapsed: boolean;
  isProfileMode: boolean;
  originalMenues: Menu[];
  toggleSidebar: () => void;
  setMenues: (menues: SidebarState["menues"]) => void;
  setProfileMode: (isProfileMode: boolean) => void;
};

export const useSidebar = create<SidebarState>((set, get) => ({
  menues: [],
  isCollapsed: false,
  isProfileMode: false,
  originalMenues: [],
  toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
  setMenues: (menues: SidebarState["menues"]) => {
    const { isProfileMode } = get();
    set({ 
      menues: isProfileMode ? get().menues : menues,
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
      set({ isProfileMode: true, menues: profileMenues });
    } else {
      // Restore original menus
      set({ isProfileMode: false, menues: originalMenues });
    }
  },
}));
