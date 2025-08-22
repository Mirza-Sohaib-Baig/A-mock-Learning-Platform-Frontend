"use client";

import {
  EmailIcon,
  LinkedinIcon,
  PhoneIcon,
  PortfolioIcon,
  WebsiteIcon,
} from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  useProfile,
  useProfileCompletionCalculation,
} from "@/hooks/use-profile";
import { useUser } from "@/hooks/use-user";
import { Pencil, Share2, User } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";

export function ProfileBanner() {
  const router = useRouter();
  const { data: profile, isLoading } = useProfile();
  const { user } = useUser();
  const { completionPercentage, isComplete, missingQuestions } =
    useProfileCompletionCalculation();

  const handleProfileCompletionClick = () => {
    router.push("/signup/onboarding");
  };

  // Get user's display name from profile data
  const displayName =
    profile?.user?.firstName && profile?.user?.lastName
      ? `${profile.user.firstName} ${profile.user.lastName}`
      : user?.username || "Complete Your Profile";

  const userEmail = profile?.user?.email || user?.email || "Add your email";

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
                {isLoading ? "Loading..." : displayName}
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
                  {isLoading ? "Loading..." : userEmail}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  {isLoading
                    ? "Loading..."
                    : profile?.phone || "Add your phone"}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#989898] dark:text-gray-400 mb-4">
            #{profile?.user?.userId?.slice(-8) || "Loading..."}
          </p>

          {/* Social Links and Action Buttons */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 gap-4">
            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-8">
              <div className="flex items-center gap-2">
                <LinkedinIcon className="w-5 h-5" />
                <span className="text-xs font-medium text-muted-forground">
                  {profile?.linkedinUrl ? "LinkedIn" : "Add LinkedIn"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <WebsiteIcon className="w-5 h-[18px]" />
                <span className="text-xs font-medium text-muted-forground">
                  {profile?.websiteUrl ? "Website" : "Add Website"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PortfolioIcon className="w-5 h-[18px]" />
                <span className="text-xs font-medium text-muted-forground">
                  {profile?.portfolioUrl ? "Portfolio" : "Add Portfolio"}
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
            <button
              onClick={handleProfileCompletionClick}
              className="text-xs font-medium text-[#333] dark:text-gray-300 hover:text-primary cursor-pointer transition-colors"
            >
              Profile completed
            </button>
            <span className="text-xs font-semibold text-[#333] dark:text-gray-300">
              {completionPercentage}%
            </span>
          </div>
          <div className="relative w-full h-1.5 bg-[#EAEAEA] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient rounded-full transition-all"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          {/* Profile Completion Message */}
          {!isComplete && (
            <div className="mt-3 text-center">
              <p className="text-xs text-muted-foreground mb-2">
                {missingQuestions.length > 0
                  ? `Complete ${missingQuestions.length} required question${
                      missingQuestions.length > 1 ? "s" : ""
                    } to finish your profile`
                  : "Complete your profile to unlock more features"}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleProfileCompletionClick}
                className="text-xs"
              >
                Complete Profile
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
