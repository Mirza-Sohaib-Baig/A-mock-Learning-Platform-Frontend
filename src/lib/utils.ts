import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Authentication utilities
export const authUtils = {
  // Get token from localStorage
  getToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access_token");
  },

  // Set token in localStorage
  setToken: (token: string): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem("access_token", token);
  },

  // Remove token from localStorage
  removeToken: (): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("access_token");
  },

  // Check if token exists and is valid
  isAuthenticated: (): boolean => {
    const token = authUtils.getToken();
    return !!token;
  },

  // Handle authentication errors
  handleAuthError: (error: any, router: any): void => {
    console.error("Authentication error:", error);
    
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      authUtils.removeToken();
      router.push("/signin");
    }
  },
};
