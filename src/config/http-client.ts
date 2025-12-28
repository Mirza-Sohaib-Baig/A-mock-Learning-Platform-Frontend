import axios from "axios";
import { detectBrowserTimezone } from "@/lib/timezone-utils";

export const httpClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api",
});

/**
 * Get the current timezone to use for API requests
 * - First tries to get from localStorage (user's saved preference)
 * - Falls back to browser timezone detection
 */
function getCurrentTimezone(): string {
  if (typeof window !== "undefined") {
    // Try to get from localStorage (saved user preference)
    const savedTimezone = localStorage.getItem("user_timezone");
    if (savedTimezone) {
      return savedTimezone;
    }
  }
  // Fall back to browser timezone
  return detectBrowserTimezone();
}

// Debug logging for API calls
console.log(
  "🌐 HTTP Client initialized with baseURL:",
  process.env.NEXT_PUBLIC_API_URL
);
console.log("🌐 Environment variables:", {
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL,
  NODE_ENV: process.env.NODE_ENV,
  NEXT_PUBLIC_NODE_ENV: process.env.NEXT_PUBLIC_NODE_ENV,
});

// Request interceptor to add auth token
httpClient.interceptors.request.use(
  (config) => {
    // Ensure headers object exists
    if (!config.headers) {
      config.headers = {} as any;
    }

    // Add authorization token if available
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
      
      // Add timezone header for backend conversion
      // NOTE: Backend primarily uses timezone from user profile (database)
      // X-Timezone header is only used as fallback if profile timezone doesn't exist
      const timezone = getCurrentTimezone();
      config.headers["X-Timezone"] = timezone;
    }

    console.log("🌐 HTTP Request:", {
      method: config.method?.toUpperCase(),
      url: config.url || "undefined",
      baseURL: config.baseURL || "undefined",
      fullURL:
        config.baseURL && config.url
          ? config.baseURL + config.url
          : "undefined",
      hasAuth: !!config.headers.Authorization,
      headers: config.headers,
    });

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
httpClient.interceptors.response.use(
  (response) => {
    
    console.log("🌐 HTTP Response:", {
      status: response.status,
      url: response.config?.url,
      data: response.data,
      headers: response.headers,
    });
    return response;
  },
  (error) => {
    // Enhanced error logging to handle all error types
    const errorDetails: any = {
      message: error?.message || "Unknown error",
    };

    // Axios-specific error properties
    if (error?.config) {
      errorDetails.url = error.config.url;
      errorDetails.method = error.config.method;
      errorDetails.baseURL = error.config.baseURL;
      errorDetails.fullURL = error.config.baseURL && error.config.url
        ? error.config.baseURL + error.config.url
        : undefined;
    }

    // Response error properties
    if (error?.response) {
      errorDetails.status = error.response.status;
      errorDetails.statusText = error.response.statusText;
      errorDetails.data = error.response.data;
      errorDetails.headers = error.response.headers;
    }

    // Network/request errors
    if (error?.code) {
      errorDetails.code = error.code;
    }
    if (error?.request) {
      errorDetails.request = "Request made but no response received";
    }

    // Log the full error object for debugging
    console.error("🌐 HTTP Error:", errorDetails);
    console.error("🌐 Full Error Object:", error);

    // Handle 401/403 errors globally
    if (error.response?.status === 401) {
      // Check if this is a question library operation that should not auto-redirect
      const isQuestionLibraryOperation =
        error.config?.url?.includes("/question-library");
      const isExamOperation = error.config?.url?.includes("/exams");

      if (isQuestionLibraryOperation || isExamOperation) {
        console.warn(
          "Authentication error on exam/question operation - letting component handle it"
        );
        // Don't auto-redirect for exam/question operations, let the component handle it
        return Promise.reject(error);
      }

      // Handle authentication errors globally
      if (
        typeof window !== "undefined" &&
        window.location.pathname !== "/signin"
      ) {
        console.warn("Authentication error - redirecting to signin");
        localStorage.removeItem("access_token");

        // Use Next.js router for navigation
        // We'll handle this in the query provider to avoid circular dependencies
        window.dispatchEvent(
          new CustomEvent("auth-error", {
            detail: { status: error.response?.status },
          })
        );
      }
    }
    return Promise.reject(error);
  }
);
