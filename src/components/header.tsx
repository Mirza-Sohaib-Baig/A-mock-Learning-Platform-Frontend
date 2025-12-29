import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";
import { ProfileButton } from "./profile-button";
import { SupportButton } from "./support-button";

interface HeaderProps {
  children: React.ReactNode;
  showThemeToggle?: boolean;
  showProfile?: boolean;
  className?: string;
}
export function Header({
  children,
  showThemeToggle = true,
  showProfile = true,
  className,
}: HeaderProps) {
  return (
    <header
      className={cn(
        "flex items-center justify-between border-b border-border bg-background px-6 py-2",
        className
      )}
    >
      {children}
      <div className="flex items-center gap-2">
        <SupportButton />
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
