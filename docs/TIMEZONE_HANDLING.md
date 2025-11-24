# Timezone Handling - Frontend Implementation

## Overview

The backend handles all timezone conversion. Dates are stored in UTC in the database and converted to the user's preferred timezone before being sent to the frontend.

### Timezone Priority

1. **User Profile Timezone** - If the user has a timezone saved in their profile, the backend uses that
2. **Browser Timezone** - If no profile timezone exists, the backend uses the `X-Timezone` header sent with each request (detected from browser)

## Key Principles

1. **Backend converts all dates** - Dates are already in the user's timezone when received
2. **Frontend displays as-is** - No additional timezone conversion needed
3. **Parse with timezone awareness** - Dates include timezone offset (e.g., `2025-10-31T11:05:25-07:00`)

## Backend Response Format

All API responses include:
```json
{
  "code": 200,
  "status": "success",
  "message": "Success",
  "data": [...],
  "_timezone": "America/Los_Angeles"  // Timezone used for conversion
}
```

Date fields in responses:
- `startTime`: `"2025-10-31T11:05:25-07:00"` (already converted)
- `endTime`: `"2025-10-31T12:05:25-07:00"` (already converted)
- `createdAt`: `"2025-11-04T10:21:31-07:00"` (already converted)

## Frontend Implementation

### 1. Timezone Utilities (`src/lib/timezone-utils.ts`)

Use these utilities for parsing and formatting dates:

```typescript
import { parseBackendDate, formatDateForDisplay } from "@/lib/timezone-utils";

// ✅ CORRECT: Parse backend date (already in user's timezone)
const eventStartTime = parseBackendDate(event.startTime);
const formatted = formatDateForDisplay(eventStartTime);

// ❌ WRONG: Don't specify timeZone option - it will double-convert!
const wrong = new Date(event.startTime).toLocaleString('en-US', { 
  timeZone: 'America/Los_Angeles' 
});
```

### 2. Timezone Hook (`src/hooks/use-timezone.ts`)

The `useTimezone` hook:
- Gets timezone from user profile if available
- Falls back to browser timezone detection if not set
- Syncs timezone to localStorage for HTTP client requests

```typescript
import { useTimezone } from "@/hooks/use-timezone";

function MyComponent() {
  const { timezone, isSavedToProfile, browserTimezone } = useTimezone();
  // timezone: current timezone (from profile or browser)
  // isSavedToProfile: whether timezone is saved in user profile
  // browserTimezone: browser-detected timezone (fallback)
}
```

**Backend Behavior:**
- Uses timezone from user profile if available
- If no profile timezone, uses `X-Timezone` header from request
- Frontend automatically sends browser timezone in `X-Timezone` header

### 3. HTTP Client Timezone Header

The HTTP client (`src/config/http-client.ts`) automatically includes the `X-Timezone` header in all requests:

```typescript
// Automatically added to all requests
config.headers["X-Timezone"] = timezone; // From profile or browser
```

This ensures the backend always has a timezone to use, even if the user hasn't saved one to their profile yet.

### 4. Timezone Initializer Component

Include `<TimezoneInitializer />` in your app layout to ensure timezone is synced:

```typescript
import { TimezoneInitializer } from "@/components/timezone-initializer";

export default function Home() {
  return (
    <>
      <TimezoneInitializer />
      {/* rest of your component */}
    </>
  );
}
```

### 4. Date Formatting Examples

#### ✅ CORRECT: Parse and display as-is
```typescript
import { parseBackendDate, formatDateLocale, formatTimeLocale } from "@/lib/timezone-utils";

const startTime = parseBackendDate(event.startTime);
const dateStr = formatDateLocale(startTime); // "Oct 31, 2025"
const timeStr = formatTimeLocale(startTime); // "11:05 AM"
```

#### ✅ CORRECT: Use date-fns with parsed Date
```typescript
import { parseBackendDate } from "@/lib/timezone-utils";
import { format } from "date-fns";

const startTime = parseBackendDate(event.startTime);
const formatted = format(startTime, "MMM d, h:mm a"); // "Oct 31, 11:05 AM"
```

#### ❌ WRONG: Don't specify timeZone in toLocaleString
```typescript
// This will double-convert an already-converted date!
const wrong = new Date(event.startTime).toLocaleString('en-US', { 
  timeZone: 'America/Los_Angeles' // ❌ Don't do this!
});
```

### 5. When User Changes Timezone

1. Update profile: `PUT /api/profile` with `{ timezone: "America/New_York" }`
2. Backend clears cache automatically
3. Frontend syncs new timezone to localStorage
4. HTTP client automatically uses new timezone in `X-Timezone` header
5. Re-fetch data - new requests will use the updated timezone

The account info modal already handles timezone updates. When a user changes their timezone preference:
- It's saved to their profile (persistent)
- It's synced to localStorage (for immediate use in HTTP headers)
- Backend uses the profile timezone for all future conversions

## Common Patterns

### Parsing Backend Dates
```typescript
import { parseBackendDate } from "@/lib/timezone-utils";

// For ISO strings with timezone offset
const date = parseBackendDate("2025-10-31T11:05:25-07:00");

// For date/time strings that need construction (legacy format)
const dateTimeStr = `${timeslot.date}T${timeslot.startTime}`;
const date = parseBackendDate(dateTimeStr);
```

### Formatting for Display
```typescript
import { formatDateLocale, formatTimeLocale, formatDateTimeLocale } from "@/lib/timezone-utils";

const date = parseBackendDate(event.startTime);
const dateStr = formatDateLocale(date);        // "Oct 31, 2025"
const timeStr = formatTimeLocale(date);        // "11:05 AM"
const dateTimeStr = formatDateTimeLocale(date); // "Oct 31, 2025, 11:05 AM"
```

### Using date-fns
```typescript
import { parseBackendDate } from "@/lib/timezone-utils";
import { format } from "date-fns";

const date = parseBackendDate(event.startTime);
const formatted = format(date, "MMM d, h:mm a"); // "Oct 31, 11:05 AM"
```

## Migration Checklist

When updating existing code:

- [ ] Replace `new Date(dateString)` with `parseBackendDate(dateString)`
- [ ] Remove `timeZone` option from `toLocaleString()` calls
- [ ] Use `formatDateForDisplay()` or date-fns `format()` instead of `toLocaleString()` with timeZone
- [ ] Add `<TimezoneInitializer />` to main layout/page
- [ ] Test that dates display correctly after timezone changes

## Summary

- ✅ Backend handles all timezone conversion
- ✅ Frontend displays dates as-is (already converted)
- ✅ Use `parseBackendDate()` to parse backend dates
- ✅ Use `formatDateForDisplay()` or date-fns `format()` for display
- ✅ Do NOT specify `timeZone` option in formatting functions
- ✅ Initialize timezone on first visit with `<TimezoneInitializer />`

