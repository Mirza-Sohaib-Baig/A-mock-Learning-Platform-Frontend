import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { HeadphonesIcon } from "lucide-react";

export function InstructorHeader({ children }: { children: React.ReactNode }) {
  return (
    <header className="flex items-center justify-between border-b border-border px-3 sm:px-4 lg:px-6 py-3 sm:py-4 bg-background">
      <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
        {children}
      </div>

      <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
        {/* Support Button */}
        <Button className="bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600 text-xs sm:text-sm">
          <HeadphonesIcon className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2" />
          <span className="hidden sm:inline">Support</span>
        </Button>

        {/* Theme Toggle */}
        <ThemeToggle />

        {/* Profile Avatar */}
        <Avatar className="w-8 h-8 sm:w-10 sm:h-10">
          <AvatarImage src="https://github.com/shadcn.png" alt="profile" />
          <AvatarFallback className="text-xs sm:text-sm">MW</AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
