"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useRouter } from "next/navigation";

export function ProfileButton() {
  const router = useRouter();

  const handleProfileClick = () => {
    router.push("/profile");
  };

  return (
    <Avatar onClick={handleProfileClick} className="cursor-pointer">
      <AvatarImage src="https://github.com/shadcn.png" alt="profile" />
      <AvatarFallback>JH</AvatarFallback>
    </Avatar>
  );
}
