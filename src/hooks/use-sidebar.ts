import { Menu } from "@/types/menues";
import { create } from "zustand";

type SidebarState = {
  menues: Menu[];
  isCollapsed: boolean;
  isProfileMode: boolean;
  isImportMode: boolean;
  originalMenues: Menu[];
  selectedRoleId: string | null;
  toggleSidebar: () => void;
  setMenues: (menues: SidebarState["menues"]) => void;
  setProfileMode: (isProfileMode: boolean) => void;
  setImportMode: (isImportMode: boolean) => void;
  setSelectedRoleId: (roleId: string | null) => void;
};

// Get selected role ID from localStorage
const getStoredSelectedRoleId = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('selectedRoleId');
};

// Save selected role ID to localStorage
const saveSelectedRoleId = (roleId: string | null) => {
  if (typeof window === 'undefined') return;
  if (roleId) {
    localStorage.setItem('selectedRoleId', roleId);
  } else {
    localStorage.removeItem('selectedRoleId');
  }
};

export const useSidebar = create<SidebarState>((set, get) => ({
  menues: [],
  isCollapsed: false,
  isProfileMode: false,
  isImportMode: false,
  originalMenues: [],
  selectedRoleId: getStoredSelectedRoleId(),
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
  setSelectedRoleId: (roleId: string | null) => {
    saveSelectedRoleId(roleId);
    set({ selectedRoleId: roleId });
  },
}));
