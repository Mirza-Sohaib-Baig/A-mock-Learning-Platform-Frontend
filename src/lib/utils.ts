import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Format duration in seconds to human readable format
// Construct profile image URL from imageUrl field
export function getProfileImageUrl(imageUrl: string | null | undefined, cacheBust?: boolean): string | undefined {
  if (!imageUrl) return undefined;
  
  let finalUrl: string;
  
  // If already a full URL, return as is
  if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
    finalUrl = imageUrl;
  } else if (imageUrl.startsWith("/")) {
    // If starts with /, just prepend API URL
    finalUrl = `${process.env.NEXT_PUBLIC_API_URL || ""}${imageUrl}`;
  } else {
    // Otherwise, add / between API URL and imageUrl
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
    finalUrl = `${apiUrl}/${imageUrl}`;
  }
  
  // Add cache-busting query parameter if requested
  if (cacheBust) {
    const separator = finalUrl.includes("?") ? "&" : "?";
    finalUrl = `${finalUrl}${separator}t=${Date.now()}`;
  }
  
  return finalUrl;
}

export function formatDuration(seconds: number): string {
  if (seconds < 60) {
    return `${Math.round(seconds)}s`;
  } else if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.round(seconds % 60);
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  } else {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
  }
}

// Format date to relative time or absolute date
export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) {
    return 'Just now';
  } else if (diffInSeconds < 3600) {
    const minutes = Math.floor(diffInSeconds / 60);
    return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 86400) {
    const hours = Math.floor(diffInSeconds / 3600);
    return `${hours} hour${hours > 1 ? 's' : ''} ago`;
  } else if (diffInSeconds < 604800) {
    const days = Math.floor(diffInSeconds / 86400);
    return `${days} day${days > 1 ? 's' : ''} ago`;
  } else {
    return date.toLocaleDateString();
  }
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
