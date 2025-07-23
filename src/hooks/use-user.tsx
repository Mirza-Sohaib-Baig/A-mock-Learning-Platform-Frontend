import { AuthUser } from "@/types/auth";
import { create } from "zustand";

type UserState = {
  user: AuthUser | null;
  isLoading: boolean;
  setUser: (user: AuthUser) => void;
  clearUser: () => void;
  setLoading: (loading: boolean) => void;
};

export const useUser = create<UserState>((set) => ({
  user: null,
  isLoading: false,
  setUser: (user: AuthUser) => set({ user, isLoading: false }),
  clearUser: () => set({ user: null, isLoading: false }),
  setLoading: (isLoading: boolean) => set({ isLoading }),
}));
