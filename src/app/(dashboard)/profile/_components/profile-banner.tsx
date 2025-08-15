import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Pencil, User } from "lucide-react";
import Image from "next/image";

export function ProfileBanner() {
  return (
    <div className="relative h-65">
      <Image
        src="/images/banner.jpg"
        alt="Profile Banner"
        className="object-cover w-full h-50 rounded-xl"
        width={1000}
        height={1000}
      />
      <Button
        variant="transluse"
        size="sm"
        className="absolute top-4 right-4 w-20"
      >
        <Pencil /> Edit
      </Button>
      <div className="absolute bottom-0 left-5">
        <Avatar className="size-35 border-3 border-background">
          <AvatarImage src="/images/profile.jpg" className="bg-background" />
          <AvatarFallback>
            <User className="size-10" />
          </AvatarFallback>
        </Avatar>
      </div>
    </div>
  );
}
