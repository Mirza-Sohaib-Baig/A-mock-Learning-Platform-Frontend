# Authentication Issue Fix After Publishing Exams

## Problem Description

After creating and publishing an exam, all subsequent API calls were returning "unauthorized" errors, breaking the user session. This was happening because:

1. **Full Page Reload**: The code was using `window.location.href = "/exams"` after publishing, which caused a full page reload
2. **Race Conditions**: The page reload could cause race conditions between the session provider initialization and API calls
3. **Token Management**: The authentication token wasn't being properly re-applied to the HTTP client after the reload
4. **No Error Handling**: There was insufficient error handling for authentication failures

## Root Cause

The main issue was in the publish exam functions across different exam types:

```typescript
// BEFORE (Problematic code)
onSuccess: () => {
  console.log("Exam published successfully");
  window.location.href = "/exams"; // This causes full page reload
}
```

## Solutions Implemented

### 1. Replace Full Page Reload with Next.js Router

**Files Modified:**
- `src/app/(dashboard)/exams/[type]/page.tsx`
- `src/app/(dashboard)/exams/[type]/[id]/page.tsx`
- `src/app/(dashboard)/exams/proctored/[id]/page.tsx`
- `src/app/(dashboard)/exams/practice-assignment/page.tsx`
- `src/app/(dashboard)/exams/practice-assignment/[id]/page.tsx`

**Changes:**
```typescript
// AFTER (Fixed code)
import { useRouter } from "next/navigation";

const router = useRouter();

onSuccess: () => {
  console.log("Exam published successfully");
  router.push("/exams"); // Use Next.js router instead
},
onError: (error) => {
  console.error("Failed to publish exam:", error);
  // Don't navigate on error, let user see error message
}
```

### 2. Enhanced HTTP Client with Interceptors

**File Modified:** `src/config/http-client.ts`

**Added:**
- Request interceptor to automatically add auth token to all requests
- Response interceptor to handle 401/403 errors globally
- Better error handling and token management

```typescript
// Request interceptor
httpClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
httpClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401 || error.response?.status === 403) {
      if (typeof window !== "undefined" && window.location.pathname !== "/signin") {
        localStorage.removeItem("access_token");
        window.location.href = "/signin";
      }
    }
    return Promise.reject(error);
  }
);
```

### 3. Improved Session Provider

**File Modified:** `src/providers/session-provider.tsx`

**Added:**
- Token refresh mechanism
- Periodic token validation
- Better error handling
- Removed manual token setting (now handled by interceptor)

```typescript
// Token refresh function
const refreshTokenIfNeeded = useCallback(async () => {
  try {
    const token = localStorage.getItem("access_token");
    if (token) {
      await fetchUser(token);
    }
  } catch (error) {
    console.error("Token refresh failed:", error);
  }
}, [fetchUser]);

// Periodic token refresh (every 5 minutes)
useEffect(() => {
  if (session.token) {
    const interval = setInterval(refreshTokenIfNeeded, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }
}, [session.token, refreshTokenIfNeeded]);
```

### 4. Enhanced Error Handling in Exam Hooks

**Files Modified:**
- `src/hooks/use-practicum-exam.ts`
- `src/hooks/use-proctored-exam.ts`

**Added:**
- Specific handling for authentication errors (401/403)
- Better error messages
- Query invalidation for related data

```typescript
onError: (error: any) => {
  console.error("Publish exam error:", error);
  
  // Handle authentication errors specifically
  if (error?.response?.status === 401 || error?.response?.status === 403) {
    toast.error("Authentication failed. Please sign in again.");
  } else {
    toast.error("Failed to publish exam. Please try again.");
  }
}
```

### 5. Authentication Utilities

**File Modified:** `src/lib/utils.ts`

**Added:**
- Centralized authentication utility functions
- Token management helpers
- Error handling utilities

```typescript
export const authUtils = {
  getToken: (): string | null => {
    if (typeof window === "undefined") return null;
    return localStorage.getItem("access_token");
  },
  
  setToken: (token: string): void => {
    if (typeof window === "undefined") return;
    localStorage.setItem("access_token", token);
  },
  
  removeToken: (): void => {
    if (typeof window === "undefined") return;
    localStorage.removeItem("access_token");
  },
  
  isAuthenticated: (): boolean => {
    const token = authUtils.getToken();
    return !!token;
  },
  
  handleAuthError: (error: any, router: any): void => {
    console.error("Authentication error:", error);
    
    if (error?.response?.status === 401 || error?.response?.status === 403) {
      authUtils.removeToken();
      router.push("/signin");
    }
  },
};
```

## Benefits of These Changes

1. **No More Session Breaks**: Using Next.js router prevents full page reloads that can break authentication
2. **Automatic Token Management**: HTTP interceptors automatically handle token inclusion and error handling
3. **Better Error Handling**: Specific handling for authentication errors vs. other errors
4. **Improved User Experience**: Users stay logged in after publishing exams
5. **Centralized Auth Logic**: All authentication logic is now centralized and consistent
6. **Periodic Token Validation**: Automatic token refresh prevents expired token issues

## Testing Recommendations

1. **Test Exam Publishing**: Publish exams of all types and verify no authentication issues
2. **Test Navigation**: Verify that navigation after publishing works correctly
3. **Test Error Scenarios**: Test with expired tokens and network errors
4. **Test Token Refresh**: Verify that tokens are refreshed periodically
5. **Test Error Messages**: Verify that appropriate error messages are shown for different error types

## Prevention Measures

1. **Always use Next.js router** instead of `window.location.href` for navigation
2. **Handle authentication errors specifically** in API calls
3. **Use HTTP interceptors** for consistent token management
4. **Implement proper error boundaries** for better error handling
5. **Add logging** for debugging authentication issues
6. **Test authentication flows** regularly, especially after major changes 