"use client";

import { ThemeApiService } from "@/services/theme-api";
import { useTheme } from "next-themes";
import { useCallback, useEffect, useState } from "react";

export function useThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ensure component is mounted to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  // Load theme from backend on mount
  useEffect(() => {
    const loadUserTheme = async () => {
      if (!mounted) return;

      try {
        setIsLoading(true);
        setError(null);
        const userTheme = await ThemeApiService.getCurrentTheme();

        // Only update if different from current theme
        if (userTheme !== theme) {
          setTheme(userTheme);
        }
      } catch (err) {
        console.warn("Failed to load user theme from backend:", err);
        setError(err instanceof Error ? err.message : "Failed to load theme");
        // Continue with local theme if backend fails
      } finally {
        setIsLoading(false);
      }
    };

    loadUserTheme();
  }, [mounted, setTheme, theme]);

  const isDarkMode = mounted ? theme === "dark" : false;

  const toggleTheme = useCallback(async () => {
    if (isLoading) return;

    try {
      setIsLoading(true);
      setError(null);

      // Optimistically update local theme first
      const newTheme = isDarkMode ? "light" : "dark";
      setTheme(newTheme);

      // Then sync with backend
      await ThemeApiService.setTheme(newTheme);
    } catch (err) {
      console.error("Failed to sync theme with backend:", err);
      setError(err instanceof Error ? err.message : "Failed to save theme");

      // Revert local theme on error
      setTheme(isDarkMode ? "dark" : "light");
    } finally {
      setIsLoading(false);
    }
  }, [isDarkMode, setTheme, isLoading]);

  const setSpecificTheme = useCallback(async (newTheme: "light" | "dark") => {
    if (isLoading || newTheme === theme) return;

    try {
      setIsLoading(true);
      setError(null);

      // Optimistically update local theme first
      setTheme(newTheme);

      // Then sync with backend
      await ThemeApiService.setTheme(newTheme);
    } catch (err) {
      console.error("Failed to sync theme with backend:", err);
      setError(err instanceof Error ? err.message : "Failed to save theme");

      // Revert local theme on error
      setTheme(theme === "dark" ? "dark" : "light");
    } finally {
      setIsLoading(false);
    }
  }, [theme, setTheme, isLoading]);

  return {
    isDarkMode,
    toggleTheme,
    setSpecificTheme,
    theme,
    setTheme,
    mounted,
    isLoading,
    error,
  };
} 