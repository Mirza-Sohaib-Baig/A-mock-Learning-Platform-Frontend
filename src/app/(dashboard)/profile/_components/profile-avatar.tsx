"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useProfile, useUploadProfileImage } from "@/hooks/use-profile";

interface ProfileAvatarProps {
  onProfileImageUpload: () => void;
}

export function ProfileAvatar({ onProfileImageUpload }: ProfileAvatarProps) {
  const { data: profile } = useProfile();
  const uploadProfileImage = useUploadProfileImage();

  return (
    <Avatar className="absolute -top-14 left-3 size-28 border-4 border-white">
      <AvatarImage
        src={
          profile?.user?.imageUrl
            ? `${
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
              }/${profile.user.imageUrl}`
            : undefined
        }
        className="bg-gray-300 object-cover"
      />
      <AvatarFallback className="bg-gray-300 text-gray-600 text-2xl font-semibold">
        {profile?.user?.firstName?.[0]}
        {profile?.user?.lastName?.[0]}
      </AvatarFallback>
    </Avatar>
  );
}
