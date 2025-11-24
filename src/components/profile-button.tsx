"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useProfile } from "@/hooks/use-profile";
import { useSidebar } from "@/hooks/use-sidebar";
import { useUser } from "@/hooks/use-user";
import { cn, getProfileImageUrl } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useMemo } from "react";

// Helper function to determine if user should have access to profile features
const isLearnerRole = (roles: string[]): boolean => {
  const learnerRoles = ['learner', 'Learner', 'student', 'Student'];
  return roles.some(role => learnerRoles.includes(role));
};

export function ProfileButton() {
  const router = useRouter();
  const { user } = useUser();
  const { setProfileMode } = useSidebar();

  const isLearner = useMemo(() => user?.roles ? isLearnerRole(user.roles) : false, [user?.roles]);
  const isAdmin = useMemo(() => user?.roles.includes("admin"), [user?.roles]);

  const { data: profile } = useProfile({
    enabled: isLearner, // Only enable profile for learners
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
      onClick={isLearner ? handleProfileClick : undefined}
      className={cn("cursor-pointer hover:opacity-80 transition-opacity", {
        "cursor-default": !isLearner,
      })}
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