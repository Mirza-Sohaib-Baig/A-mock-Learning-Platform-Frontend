import { Menu } from "@/types/menues";
import { create } from "zustand";

type SidebarState = {
  menues: Menu[];
  isCollapsed: boolean;
  toggleSidebar: () => void;
  setMenues: (menues: SidebarState["menues"]) => void;
};

export const useSidebar = create<SidebarState>((set) => ({
  menues: [],
  isCollapsed: false,
  toggleSidebar: () => set((state) => ({ isCollapsed: !state.isCollapsed })),
  setMenues: (menues: SidebarState["menues"]) => set({ menues }),
}));
