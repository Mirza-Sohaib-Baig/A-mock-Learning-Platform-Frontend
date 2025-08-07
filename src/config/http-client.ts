import axios from "axios";

export const httpClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
});

// Request interceptor to add auth token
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

// Response interceptor to handle auth errors
httpClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error("HTTP Client Error:", {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });

    // Handle 401/403 errors globally
    if (error.response?.status === 401 || error.response?.status === 403) {
      // Check if this is a question library operation that should not auto-redirect
      const isQuestionLibraryOperation = error.config?.url?.includes('/question-library');
      const isExamOperation = error.config?.url?.includes('/exams');
      
      if (isQuestionLibraryOperation || isExamOperation) {
        console.warn("Authentication error on exam/question operation - letting component handle it");
        // Don't auto-redirect for exam/question operations, let the component handle it
        return Promise.reject(error);
      }
      
      // Handle authentication errors globally
      if (typeof window !== "undefined" && window.location.pathname !== "/signin") {
        console.warn("Authentication error - redirecting to signin");
        localStorage.removeItem("access_token");
        
        // Use Next.js router for navigation
        // We'll handle this in the query provider to avoid circular dependencies
        window.dispatchEvent(new CustomEvent('auth-error', { 
          detail: { status: error.response?.status } 
        }));
      }
    }
    return Promise.reject(error);
  }
);
