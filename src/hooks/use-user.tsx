import { AuthUser } from "@/types/auth";
import { create } from "zustand";

type UserState = {
  user: AuthUser | null;
  setUser: (user: AuthUser) => void;
};

export const useUser = create<UserState>((set) => ({
  user: null,
  setUser: (user: AuthUser) => set({ user }),
}));
