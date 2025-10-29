"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { useUser } from "@/hooks/use-user";
import { HeadphonesIcon } from "lucide-react";

export function InstructorHeader({ children }: { children: React.ReactNode }) {
  const { user } = useUser();

  // Get profile image URL - use image property from AuthUser or construct from imageUrl if available
  const profileImageUrl = user?.image 
    ? user.image.startsWith('http')
      ? user.image
      : `${process.env.NEXT_PUBLIC_API_URL || ""}${user.image.startsWith('/') ? '' : '/'}${user.image}`
    : (user as any)?.imageUrl
      ? (user as any).imageUrl.startsWith('http')
        ? (user as any).imageUrl
        : `${process.env.NEXT_PUBLIC_API_URL || ""}${(user as any).imageUrl.startsWith('/') ? '' : '/'}${(user as any).imageUrl}`
      : undefined;

  // Get initials from username or email
  const getInitials = () => {
    // Try to extract first and last name from username if it contains a space or is formatted
    if (user?.username) {
      const names = user.username.trim().split(/\s+/);
      if (names.length >= 2) {
        return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
      }
      // If username is "MarkWood" style (camelCase), try to split it
      if (names[0].match(/[a-z][A-Z]/)) {
        const split = names[0].replace(/([a-z])([A-Z])/g, '$1 $2').split(' ');
        if (split.length >= 2) {
          return `${split[0][0]}${split[split.length - 1][0]}`.toUpperCase();
        }
      }
      // Otherwise use first 2 characters of username
      return names[0].slice(0, 2).toUpperCase();
    }
    // Fallback to email initials
    if (user?.email) {
      return user.email.slice(0, 2).toUpperCase();
    }
    return "U";
  };

  const initials = getInitials();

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
          <AvatarImage src={profileImageUrl} alt={user?.username || user?.email || "Profile"} />
          <AvatarFallback className="bg-primary text-primary-foreground font-medium text-xs sm:text-sm">
            {initials}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
