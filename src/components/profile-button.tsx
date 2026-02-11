"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useProfile } from "@/hooks/use-profile";
import { useSidebar } from "@/hooks/use-sidebar";
import { useUser } from "@/hooks/use-user";
import { cn, getProfileImageUrl } from "@/lib/utils";
import { useRouter, usePathname } from "next/navigation";
import { useMemo } from "react";
import { useAuth } from "@/hooks/use-auth";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";

// Helper function to determine if user should have access to profile features
const isLearnerRole = (roles: string[]): boolean => {
  const learnerRoles = ['learner', 'Learner', 'student', 'Student'];
  return roles.some(role => learnerRoles.includes(role));
};

interface ProfileButtonProps {
  className?: string;
}

export function ProfileButton({ className }: ProfileButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useUser();
  const { whoamiUser } = useAuth();
  const { setProfileMode, selectedRoleId } = useSidebar();

  // Check if user has learner dashboard access (either Learner or Coach)
  const hasLearnerDashboardAccess = useMemo(() => {
    if (!whoamiUser) return false;
    return (
      hasWhoamiPermission(whoamiUser, "Dashboard", "Learner", "View", selectedRoleId) ||
      hasWhoamiPermission(whoamiUser, "Dashboard", "Coach", "View", selectedRoleId)
    );
  }, [whoamiUser, selectedRoleId]);

  const isLearner = useMemo(() => user?.roles ? isLearnerRole(user.roles) : false, [user?.roles]);

  // Check if we're on learner dashboard routes
  const isOnLearnerDashboard = useMemo(() => {
    return pathname?.startsWith("/home") || pathname?.startsWith("/profile") || pathname?.startsWith("/courses");
  }, [pathname]);

  // Check if we're on instructor dashboard routes
  const isOnInstructorDashboard = useMemo(() => {
    return pathname?.startsWith("/instructor");
  }, [pathname]);

  // Enable profile for learners, users with learner dashboard access, when on learner dashboard, or when on instructor dashboard
  const shouldEnableProfile = isLearner || hasLearnerDashboardAccess || isOnLearnerDashboard || isOnInstructorDashboard;

  const { data: profile } = useProfile({
    enabled: shouldEnableProfile,
  });

  const handleProfileClick = () => {
    setProfileMode(true);
    router.push("/profile");
  };

  // Get profile image from profile data or fallback to user data
  const profileImage = profile?.user?.imageUrl
    ? getProfileImageUrl(profile.user.imageUrl)
    : user?.image ? getProfileImageUrl(user.image) : undefined;

  // Get initials from profile name or fallback to email
  const initials =
    profile?.user?.firstName && profile?.user?.lastName
      ? `${profile.user.firstName[0]}${profile.user.lastName[0]}`
      : user?.email?.split("@")[0]?.slice(0, 2) || "U";

  return (
    <Avatar
      onClick={shouldEnableProfile ? handleProfileClick : undefined}
      className={cn("cursor-pointer hover:opacity-80 transition-opacity", {
        "cursor-default": !shouldEnableProfile,
      }, className)}
    >
      <AvatarImage 
        key={profile?.user?.imageUrl || user?.image || "no-image"}
        src={profileImage} 
        alt="Profile" 
      />
      <AvatarFallback className="bg-primary text-primary-foreground font-medium">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}