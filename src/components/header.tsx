import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/utils";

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
        "flex items-center justify-between border-b px-6 py-2",
        className
      )}
    >
      {children}
      <div className="flex items-center gap-2">
        {showThemeToggle && <ThemeToggle />}
        {showProfile && (
          <Avatar>
            <AvatarImage src="https://github.com/shadcn.png" alt="profile" />
            <AvatarFallback>JH</AvatarFallback>
          </Avatar>
        )}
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
    <h1 className={cn("text-lg font-semibold text-gray-900", className)}>
      {children}
    </h1>
  );
}
