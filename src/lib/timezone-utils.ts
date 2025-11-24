/**
 * Timezone utilities for handling backend-converted dates
 * 
 * IMPORTANT: The backend already converts all dates to the user's saved timezone.
 * Do NOT perform additional timezone conversion on the frontend.
 * 
 * Dates from the backend include timezone offset (e.g., "2025-10-31T11:05:25-07:00")
 * Simply parse and display them as-is.
 */

/**
 * Get the expected timezone offset for a given timezone
 * Returns offset string like "+08:00" or "-10:00"
 */
export function getTimezoneOffset(timezone: string): string {
  try {
    const now = new Date();
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      timeZoneName: "longOffset",
    });
    const parts = formatter.formatToParts(now);
    const offsetPart = parts.find(part => part.type === "timeZoneName");
    
    if (offsetPart?.value) {
      // Extract offset from strings like "GMT+8" or "GMT-10"
      const match = offsetPart.value.match(/([+-]\d+)/);
      if (match) {
        const hours = parseInt(match[1]);
        const sign = hours >= 0 ? "+" : "-";
        const absHours = Math.abs(hours);
        return `${sign}${String(absHours).padStart(2, "0")}:00`;
      }
    }
    
    // Fallback: calculate offset manually
    const utcDate = new Date(now.toLocaleString("en-US", { timeZone: "UTC" }));
    const tzDate = new Date(now.toLocaleString("en-US", { timeZone: timezone }));
    const offsetMinutes = (tzDate.getTime() - utcDate.getTime()) / (1000 * 60);
    const offsetHours = Math.floor(Math.abs(offsetMinutes) / 60);
    const sign = offsetMinutes >= 0 ? "+" : "-";
    return `${sign}${String(offsetHours).padStart(2, "0")}:00`;
  } catch (error) {
    console.error("Error calculating timezone offset:", error);
    return "+00:00";
  }
}

/**
 * Detect the user's browser timezone
 * @returns IANA timezone string (e.g., "America/New_York", "Europe/London")
 */
export function detectBrowserTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone;
  } catch (error) {
    console.warn("Failed to detect browser timezone, defaulting to UTC", error);
    return "UTC";
  }
}

/**
 * Parse a date string that already includes timezone offset
 * The backend sends dates like "2025-10-31T11:05:25-07:00"
 * This function simply creates a Date object - no conversion needed
 * 
 * @param dateString - Date string with timezone offset from backend
 * @returns Date object (already in user's timezone)
 */
export function parseBackendDate(dateString: string | null | undefined): Date | null {
  if (!dateString) return null;
  
  try {
    // The Date constructor automatically parses the timezone offset
    // No additional conversion needed - backend already converted it
    return new Date(dateString);
  } catch (error) {
    console.error("Failed to parse date:", dateString, error);
    return null;
  }
}

/**
 * Format a date for display (already in user's timezone, no conversion)
 * 
 * IMPORTANT: The date string from backend already includes timezone offset.
 * When we parse it with `new Date()`, JavaScript creates a Date object.
 * However, `toLocaleString()` will convert it to the browser's local timezone.
 * 
 * To display the date as the backend intended (in the user's profile timezone),
 * we extract the date/time components directly from the ISO string.
 * 
 * @param dateString - Original date string from backend (with timezone offset, e.g., "2025-11-01T03:05:25+09:00")
 * @param options - Formatting options
 * @returns Formatted date string
 */
export function formatDateForDisplay(
  dateString: string | null | undefined,
  options?: { dateStyle?: "full" | "long" | "medium" | "short"; timeStyle?: "full" | "long" | "medium" | "short" }
): string {
  if (!dateString) return "-";
  
  try {
    // Parse the ISO string to extract date/time components
    // Format: "2025-11-01T03:05:25+09:00"
    const isoMatch = dateString.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})([+-]\d{2}):(\d{2})$/);
    
    if (isoMatch) {
      const [, year, month, day, hour, minute, second] = isoMatch;
      const monthIndex = parseInt(month) - 1; // JavaScript months are 0-indexed
      
      // Create a date object using the components (this preserves the timezone info)
      // We'll format it directly without timezone conversion
      const date = new Date(parseInt(year), monthIndex, parseInt(day), parseInt(hour), parseInt(minute), parseInt(second));
      
      // Format using the extracted components to avoid timezone conversion
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const monthName = monthNames[monthIndex];
      const dayNum = parseInt(day);
      const hour12 = parseInt(hour) % 12 || 12;
      const ampm = parseInt(hour) >= 12 ? "PM" : "AM";
      const minuteStr = minute.padStart(2, "0");
      
      // Default format: "Nov 1, 3:05 AM"
      if (options?.dateStyle === "long") {
        return `${monthName} ${dayNum}, ${year}, ${hour12}:${minuteStr} ${ampm}`;
      }
      return `${monthName} ${dayNum}, ${hour12}:${minuteStr} ${ampm}`;
    }
    
    // Fallback: Parse as Date and format (will convert to browser timezone)
    const date = new Date(dateString);
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch (error) {
    console.error("Failed to format date:", dateString, error);
    return "-";
  }
}

/**
 * Format date as locale date string (already in user's timezone)
 */
export function formatDateLocale(dateOrString: Date | string | null | undefined): string {
  // If it's a Date, convert to ISO string; otherwise use as-is
  const dateString = dateOrString instanceof Date 
    ? dateOrString.toISOString() 
    : dateOrString;
  return formatDateForDisplay(dateString, {
    dateStyle: "medium",
  });
}

/**
 * Format time as locale time string (already in user's timezone)
 */
export function formatTimeLocale(dateOrString: Date | string | null | undefined): string {
  // If it's a Date, convert to ISO string; otherwise use as-is
  const dateString = dateOrString instanceof Date 
    ? dateOrString.toISOString() 
    : dateOrString;
  return formatDateForDisplay(dateString, {
    timeStyle: "short",
  });
}

/**
 * Format date and time together (already in user's timezone)
 */
export function formatDateTimeLocale(dateOrString: Date | string | null | undefined): string {
  // If it's a Date, convert to ISO string; otherwise use as-is
  const dateString = dateOrString instanceof Date 
    ? dateOrString.toISOString() 
    : dateOrString;
  return formatDateForDisplay(dateString, {
    dateStyle: "short",
    timeStyle: "short",
  });
}

