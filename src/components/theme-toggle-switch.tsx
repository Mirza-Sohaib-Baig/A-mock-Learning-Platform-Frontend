"use client";

import { Switch } from "@/components/ui/switch";
import { useThemeToggle } from "@/hooks/use-theme-toggle";

interface ThemeToggleSwitchProps {
  className?: string;
  disabled?: boolean;
}

export function ThemeToggleSwitch({
  className,
  disabled,
}: ThemeToggleSwitchProps) {
  const { isDarkMode, toggleTheme, mounted } = useThemeToggle();

  return (
    <Switch
      checked={mounted ? isDarkMode : false}
      onCheckedChange={toggleTheme}
      disabled={!mounted || disabled}
      className={className}
    />
  );
}
