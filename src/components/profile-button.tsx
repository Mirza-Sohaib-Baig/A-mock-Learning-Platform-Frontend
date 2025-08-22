"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";

export function ProfileButton() {
  const router = useRouter();
  const { user } = useAuth();

  const handleProfileClick = () => {
    router.push("/profile");
  };

  console.log(user?.image);

  return (
    <Avatar onClick={handleProfileClick} className="cursor-pointer">
      <AvatarImage src={user?.image || ""} alt="profile" />
      <AvatarFallback>
        {user?.email?.split("@")[0]?.[0]}
        {user?.email?.split("@")[0]?.[1]}
      </AvatarFallback>
    </Avatar>
  );
}
