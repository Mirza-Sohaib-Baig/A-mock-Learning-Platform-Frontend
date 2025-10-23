"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import * as React from "react";

export function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return null;
  }

  const isLight = theme === "light";

  const toggleTheme = () => {
    setTheme(isLight ? "dark" : "light");
  };

  return (
    <button
      onClick={toggleTheme}
      className="relative inline-flex h-8 w-16 items-center rounded-full bg-gray-200 dark:bg-gray-700 transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
      role="switch"
      aria-checked={isLight}
      aria-label="Toggle theme"
    >
      {/* Sun Icon (Left Side) */}
      <div className="absolute left-1 top-1 h-6 w-6 flex items-center justify-center">
        <Sun className="h-4 w-4 text-gray-600 dark:text-gray-400" />
      </div>

      {/* Moon Icon (Right Side) */}
      <div className="absolute right-1 top-1 h-6 w-6 flex items-center justify-center">
        <Moon className="h-4 w-4 text-gray-600 dark:text-gray-400" />
      </div>

      {/* Sliding Thumb */}
      <span
        className={`inline-block h-6 w-6 transform rounded-full transition-transform duration-200 ease-in-out ${
          isLight
            ? "translate-x-1 bg-gradient-to-r from-blue-500 to-purple-500"
            : "translate-x-9 bg-gradient-to-r from-blue-500 to-purple-500"
        }`}
      >
        {/* Icon inside the thumb */}
        <div className="flex items-center justify-center h-full w-full">
          {isLight ? (
            <Sun className="h-4 w-4 text-white" />
          ) : (
            <Moon className="h-4 w-4 text-white" />
          )}
        </div>
      </span>
    </button>
  );
}
