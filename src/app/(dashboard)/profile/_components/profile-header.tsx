"use client";

import {
  EmailIcon,
  LinkedinIcon,
  PhoneIcon,
  PortfolioIcon,
  WebsiteIcon,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/hooks/use-profile";
import { useUser } from "@/hooks/use-user";
import { Pencil } from "lucide-react";
import { usePermission } from "@/hooks/use-permission";

interface ProfileHeaderProps {
  onEditProfile: () => void;
}

export function ProfileHeader({ onEditProfile }: ProfileHeaderProps) {
  const { data: profile, isLoading } = useProfile();
  const { user } = useUser();
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  // Get user's display name from profile data
  const displayName =
    profile?.user?.firstName && profile?.user?.lastName
      ? `${profile.user.firstName} ${profile.user.lastName}`
      : user?.username || "Complete Your Profile";

  const userEmail = profile?.user?.email || user?.email || "Add your email";

  return (
    <div className="space-y-2">
      {/* Username, badge, info, and Edit Button Row */}
      <div className="flex items-center justify-between">
        {/* Left side - Username, badge, and info */}
        <div className="flex items-center justify-between gap-6 w-full">
          {/* Username and badge */}
          <div className="flex items-center gap-3 flex-1">
            <h1 className="text-base font-semibold text-foreground">
              {isLoading ? "Loading..." : displayName}
            </h1>
            <div className="h-5 px-2 flex items-center justify-center rounded-[10px] border bg-gradient-faded">
              <span className="text-[10px] font-medium text-gradient">
                Upgrade Premium
              </span>
            </div>
          </div>

          {/* Contact Info */}
          <div className="flex flex-col items-end gap-1">
            {/* Edit Profile Button */}
            {canEdit && (
              <Button
                variant="ghost"
                size="sm"
                className="text-[#333] gap-1"
                onClick={onEditProfile}
              >
                <Pencil className="size-3" />
                Edit
              </Button>
            )}
            <div className="flex gap-1">
              <div className="flex items-center gap-2">
                <EmailIcon className="w-4 h-3 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  {isLoading ? "Loading..." : userEmail}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon className="w-3 h-3 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  {isLoading
                    ? "Loading..."
                    : profile?.phone || "Add your phone"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Social Links Row */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2">
          <LinkedinIcon className="w-4 h-4" />
          {profile?.linkedinUrl ? (
            <a
              href={profile.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium hover:text-blue-800 hover:underline cursor-pointer text-muted-foreground"
            >
              LinkedIn
            </a>
          ) : (
            <span className="text-xs font-medium text-muted-foreground">
              Add LinkedIn
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <WebsiteIcon className="w-4 h-4" />
          {profile?.websiteUrl ? (
            <a
              href={profile.websiteUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium hover:text-blue-800 hover:underline cursor-pointer text-muted-foreground"
            >
              Website
            </a>
          ) : (
            <span className="text-xs font-medium text-muted-foreground">
              Add Website
            </span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <PortfolioIcon className="w-4 h-4" />
          {profile?.portfolioUrl ? (
            <a
              href={profile.portfolioUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium hover:text-blue-800 hover:underline cursor-pointer text-muted-foreground"
            >
              Portfolio
            </a>
          ) : (
            <span className="text-xs font-medium text-muted-foreground">
              Add Portfolio
            </span>
          )}
        </div>
      </div>

      {/* User ID */}
      <p className="text-xs text-[#989898] dark:text-gray-400">
        #{profile?.user?.userId?.slice(-8) || "Loading..."}
      </p>
    </div>
  );
}
