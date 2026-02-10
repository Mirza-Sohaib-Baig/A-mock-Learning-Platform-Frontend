"use client";

import { ThemeToggle } from "@/components/ui/theme-toggle";
import { RoleSelector } from "@/components/role-selector";
import { useAuth } from "@/hooks/use-auth";
import { SupportButton } from "@/components/support-button";
import { ProfileButton } from "@/components/profile-button";

export function InstructorHeader({ children }: { children: React.ReactNode }) {
  const { whoamiUser } = useAuth();

  return (
    <header className="flex items-center justify-between border-b border-border px-3 sm:px-4 lg:px-6 py-3 sm:py-4 bg-background">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
        {children}
      </div>

      <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
        {/* Support Button */}
        <SupportButton />

        {/* Role Selector (shows only when user has multiple roles) */}
        <RoleSelector whoamiUser={whoamiUser} />

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Profile Avatar - same clickable implementation as learner */}
        <ProfileButton className="w-8 h-8 sm:w-10 sm:h-10" />
      </div>
    </header>
  );
}
