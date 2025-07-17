import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export function Header({ children }: { children: React.ReactNode }) {
  return (
    <header className="flex items-center justify-between border-b px-6 py-2">
      {children}
      <div className="flex items-center gap-2">
        <Avatar>
          <AvatarImage src="https://github.com/shadcn.png" alt="profile" />
          <AvatarFallback>JH</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
