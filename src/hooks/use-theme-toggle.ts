"use client";

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function useThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // Ensure component is mounted to avoid hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const isDarkMode = mounted ? theme === "dark" : false;

  const toggleTheme = () => {
    setTheme(isDarkMode ? "light" : "dark");
  };

  return {
    isDarkMode,
    toggleTheme,
    theme,
    setTheme,
    mounted,
  };
} 