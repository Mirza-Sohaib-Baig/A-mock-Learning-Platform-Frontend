"use client";

import { useTimezone } from "@/hooks/use-timezone";

/**
 * Component to initialize user timezone
 * 
 * This component should be included in the app layout to ensure
 * timezone is synced to localStorage for HTTP client requests.
 * 
 * Behavior:
 * - If user has timezone in profile, uses that
 * - If not, detects from browser and uses that
 * - Backend will use profile timezone if available, otherwise X-Timezone header
 * 
 * It's a no-op component (renders nothing) but syncs timezone via the useTimezone hook.
 */
export function TimezoneInitializer() {
  useTimezone();
  return null;
}

