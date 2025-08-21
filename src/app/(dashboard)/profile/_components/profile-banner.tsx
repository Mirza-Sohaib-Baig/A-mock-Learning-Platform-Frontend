import {
  EmailIcon,
  LinkedinIcon,
  PhoneIcon,
  PortfolioIcon,
  WebsiteIcon,
} from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Pencil, Share2, User } from "lucide-react";
import Image from "next/image";

export function ProfileBanner() {
  return (
    <div className="relative">
      {/* Banner Image */}
      <div className="relative h-[200px] rounded-t-lg overflow-hidden">
        <Image
          src="/images/banner.jpg"
          alt="Profile Banner"
          className="object-cover w-full h-full"
          width={792}
          height={150}
        />
        {/* Edit Banner Button */}
        <Button
          variant="transluse"
          size="sm"
          className="absolute top-3 right-4 h-5 px-3 gap-1 opacity-30 text-white"
        >
          <Pencil className="size-3" />
          Edit
        </Button>
      </div>

      {/* Profile Content */}
      <div className="relative bg-background rounded-b-lg pt-12 pb-6 px-6">
        {/* Profile Avatar */}
        <Avatar className="absolute -top-14 left-3 size-28 border-4 border-white">
          <AvatarImage src="/images/profile.jpg" className="bg-gray-300" />
          <AvatarFallback className="bg-gray-300 text-gray-600">
            <User className="size-10" />
          </AvatarFallback>
        </Avatar>

        {/* Edit Profile Button */}
        <div className="absolute top-6 right-6">
          <Button variant="ghost" size="sm" className="text-[#333] gap-1">
            <Pencil className="size-3" />
            Edit
          </Button>
        </div>

        {/* User Info */}
        <div className="mt-4">
          {/* Username and Contact Info Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-3">
            {/* Left side - Username and badge */}
            <div className="flex items-center gap-3">
              <h1 className="text-base font-semibold text-foreground">
                William Sadler
              </h1>
              <div className="h-5 px-2 flex items-center justify-center rounded-[10px] border bg-gradient-faded">
                <span className="text-[10px] font-medium text-gradient">
                  Upgrade Premium
                </span>
              </div>
            </div>

            {/* Right side - Contact Info */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
              <div className="flex items-center gap-2">
                <EmailIcon className="w-5 h-[14px] text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  wlliam.Sadler@gmail.com
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  (111) 1223-4567
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#989898] dark:text-gray-400 mb-4">
            #WD-22010
          </p>

          {/* Social Links and Action Buttons */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 gap-4">
            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-8">
              <div className="flex items-center gap-2">
                <LinkedinIcon className="w-5 h-5" />
                <span className="text-xs font-medium text-muted-forground">
                  Linkedin
                </span>
              </div>
              <div className="flex items-center gap-2">
                <WebsiteIcon className="w-5 h-[18px]" />
                <span className="text-xs font-medium text-muted-forground">
                  Website
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PortfolioIcon className="w-5 h-[18px]" />
                <span className="text-xs font-medium text-muted-forground">
                  Portfolio
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <Button variant="link" size="sm" className="text-foreground">
                Upload Resume
              </Button>
              <div className="flex gap-3">
                <Button variant="outline" size="sm">
                  View as Public
                </Button>
                <Button size="sm">
                  <Share2 className="w-3 h-3" />
                  Share Profile
                </Button>
              </div>
            </div>
          </div>

          {/* Profile Progress */}
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-[#333] dark:text-gray-300">
              Profile completed
            </span>
            <span className="text-xs font-semibold text-[#333] dark:text-gray-300">
              89%
            </span>
          </div>
          <div className="relative w-full h-1.5 bg-[#EAEAEA] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient rounded-full transition-all"
              style={{ width: "82%" }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
