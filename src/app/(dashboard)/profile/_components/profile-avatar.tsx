"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useProfile, useUploadProfileImage } from "@/hooks/use-profile";
import { getProfileImageUrl } from "@/lib/utils";

interface ProfileAvatarProps {
  onProfileImageUpload: () => void;
}

export function ProfileAvatar({ onProfileImageUpload }: ProfileAvatarProps) {
  const { data: profile } = useProfile();
  const uploadProfileImage = useUploadProfileImage();

  return (
    <Avatar className="absolute -top-14 left-3 size-28 border-4 border-white">
      <AvatarImage
        key={profile?.user?.imageUrl || "no-image"}
        src={getProfileImageUrl(profile?.user?.imageUrl || null)}
        className="bg-gray-300 object-cover"
      />
      <AvatarFallback className="bg-gray-300 text-gray-600 text-2xl font-semibold">
        {profile?.user?.firstName?.[0]}
        {profile?.user?.lastName?.[0]}
      </AvatarFallback>
    </Avatar>
  );
}
