 "use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SupportButton } from "@/components/support-button";
import { RoleSelector } from "@/components/role-selector";
import { useAuth } from "@/hooks/use-auth";

export function Header({ children }: { children: React.ReactNode }) {
  const { whoamiUser } = useAuth();
  return (
    <header className="flex items-center justify-between border-b px-6 py-2">
      {children}
      <div className="flex items-center gap-2">
        <SupportButton />
        <RoleSelector whoamiUser={whoamiUser} />
        <ThemeToggle />
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" alt="profile" />
          <AvatarFallback>JH</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}


export function HeaderTitle({ children }: { children: React.ReactNode }) {
  return <h1 className="text-lg font-semibold text-gray-900">{children}</h1>;
}