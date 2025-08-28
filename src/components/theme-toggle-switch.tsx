"use client";

import { Switch } from "@/components/ui/switch";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { Loader2 } from "lucide-react";

interface ThemeToggleSwitchProps {
  className?: string;
  disabled?: boolean;
  showLoadingIndicator?: boolean;
}

export function ThemeToggleSwitch({
  className,
  disabled,
  showLoadingIndicator = true,
}: ThemeToggleSwitchProps) {
  const { isDarkMode, toggleTheme, mounted, isLoading, error } =
    useThemeToggle();

  const isDisabled = !mounted || disabled || isLoading;

  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={mounted ? isDarkMode : false}
        onCheckedChange={toggleTheme}
        disabled={isDisabled}
        className={className}
      />
      {showLoadingIndicator && isLoading && (
        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
      )}
      {error && (
        <span className="text-xs text-destructive" title={error}>
          ⚠️
        </span>
      )}
    </div>
  );
}
