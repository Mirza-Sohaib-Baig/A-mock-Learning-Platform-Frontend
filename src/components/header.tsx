"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import { ProfileButton } from "./profile-button";
import { SupportButton } from "./support-button";
import { RoleSelector } from "./role-selector";
import { useAuth } from "@/hooks/use-auth";

interface HeaderProps {
  children: React.ReactNode;
  showThemeToggle?: boolean;
  showProfile?: boolean;
  showSupport?: boolean;
  className?: string;
}
export function Header({
  children,
  showThemeToggle = true,
  showProfile = true,
  showSupport = true,
  className,
}: HeaderProps) {
  const { whoamiUser } = useAuth();
  
  return (
    <header
      className={cn(
        "flex items-center justify-between border-b border-border bg-background px-6 py-2",
        className
      )}
    >
      {children}
      <div className="flex items-center gap-2">
        {showSupport && <SupportButton />}
        <RoleSelector whoamiUser={whoamiUser} />
        {showThemeToggle && <ThemeToggle />}
        {showProfile && <ProfileButton />}
      </div>
    </header>
  );
}

export function HeaderTitle({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <h1 className={cn("text-lg font-semibold text-foreground", className)}>
      {children}
    </h1>
  );
}
