"use client";

import { useEffect } from "react";
import { useProfile } from "@/hooks/use-profile";
import { detectBrowserTimezone } from "@/lib/timezone-utils";

/**
 * Hook to manage user timezone
 * 
 * - Gets timezone from user profile if available
 * - Falls back to browser timezone detection if not set
 * - Syncs profile timezone to localStorage for HTTP client
 * 
 * Backend behavior:
 * - Uses timezone from user profile if available
 * - If no profile timezone, uses X-Timezone header from request
 * - Frontend sends browser timezone in X-Timezone header as fallback
 */
export function useTimezone() {
  const { data: profile, isLoading } = useProfile();
  const browserTimezone = detectBrowserTimezone();
  const profileTimezone = profile?.timezone || null;

  // Sync profile timezone to localStorage for HTTP client
  useEffect(() => {
    if (typeof window !== "undefined") {
      if (profileTimezone) {
        // Save profile timezone to localStorage so HTTP client can use it
        const currentStored = localStorage.getItem("user_timezone");
        if (currentStored !== profileTimezone) {
          localStorage.setItem("user_timezone", profileTimezone);
          console.log("🕐 Timezone synced to localStorage (from profile):", profileTimezone);
        }
      } else {
        // If no profile timezone, use browser timezone and save it
        const currentStored = localStorage.getItem("user_timezone");
        if (currentStored !== browserTimezone) {
          localStorage.setItem("user_timezone", browserTimezone);
          console.log("🕐 Timezone synced to localStorage (from browser):", browserTimezone);
        }
      }
    }
  }, [profileTimezone, browserTimezone]);

  return {
    // Use profile timezone if available, otherwise browser timezone
    timezone: profileTimezone || browserTimezone,
    // Whether timezone is saved in user profile (persistent)
    isSavedToProfile: !!profileTimezone,
    // Browser-detected timezone (fallback)
    browserTimezone,
    isLoading,
  };
}

