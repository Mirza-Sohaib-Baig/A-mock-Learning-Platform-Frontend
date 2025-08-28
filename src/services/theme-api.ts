import { httpClient } from "@/config/http-client";

export interface ThemeResponse {
  success: boolean;
  message: string;
  data: {
    theme: "light" | "dark";
  };
}

export interface SetThemeRequest {
  theme: "light" | "dark";
}

export class ThemeApiService {
  /**
   * Get current user theme
   * GET /users/me/theme
   */
  static async getCurrentTheme(): Promise<"light" | "dark"> {
    try {
      const response = await httpClient.get("/users/me/theme");

      // Handle different response structures
      if (response.data?.data?.theme) {
        return response.data.data.theme;
      } else if (response.data?.theme) {
        return response.data.theme;
      } else {
        // Default to light theme if no theme is set
        return "light";
      }
    } catch (error: any) {
      console.error("Error fetching user theme:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });

      // Handle specific error cases
      if (error.response?.status === 401) {
        throw new Error("Authentication required. Please log in again.");
      } else if (error.response?.status === 404) {
        // User theme not set, return default
        return "light";
      } else if (error.response?.status >= 500) {
        throw new Error(
          "Server error occurred while fetching theme. Please try again later."
        );
      } else {
        // Return default theme on any other error
        console.warn("Failed to fetch theme, using default:", error.message);
        return "light";
      }
    }
  }

  /**
   * Toggle current theme (dark ↔ light)
   * PATCH /users/me/theme
   */
  static async toggleTheme(): Promise<"light" | "dark"> {
    try {
      const response = await httpClient.patch("/users/me/theme");

      // Handle different response structures
      if (response.data?.data?.theme) {
        return response.data.data.theme;
      } else if (response.data?.theme) {
        return response.data.theme;
      } else {
        throw new Error("Invalid response format from theme API");
      }
    } catch (error: any) {
      console.error("Error toggling theme:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });

      // Handle specific error cases
      if (error.response?.status === 401) {
        throw new Error("Authentication required. Please log in again.");
      } else if (error.response?.status === 400) {
        const errorMessage =
          error.response?.data?.message || "Invalid theme toggle request";
        throw new Error(errorMessage);
      } else if (error.response?.status >= 500) {
        throw new Error(
          "Server error occurred while toggling theme. Please try again later."
        );
      } else {
        throw new Error("Failed to toggle theme. Please try again.");
      }
    }
  }

  /**
   * Set specific theme
   * PATCH /users/me/theme
   */
  static async setTheme(theme: "light" | "dark"): Promise<"light" | "dark"> {
    try {
      const response = await httpClient.patch("/users/me/theme", { theme });

      // Handle different response structures
      if (response.data?.data?.theme) {
        return response.data.data.theme;
      } else if (response.data?.theme) {
        return response.data.theme;
      } else {
        throw new Error("Invalid response format from theme API");
      }
    } catch (error: any) {
      console.error("Error setting theme:", {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
        requestData: { theme },
      });

      // Handle specific error cases
      if (error.response?.status === 401) {
        throw new Error("Authentication required. Please log in again.");
      } else if (error.response?.status === 400) {
        const errorMessage =
          error.response?.data?.message || "Invalid theme value";
        throw new Error(errorMessage);
      } else if (error.response?.status === 422) {
        const errorMessage =
          error.response?.data?.message || "Validation failed";
        throw new Error(errorMessage);
      } else if (error.response?.status >= 500) {
        throw new Error(
          "Server error occurred while setting theme. Please try again later."
        );
      } else {
        throw new Error("Failed to set theme. Please try again.");
      }
    }
  }
} 