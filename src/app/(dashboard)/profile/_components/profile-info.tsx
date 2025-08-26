"use client";

import {
  EmailIcon,
  LinkedinIcon,
  PhoneIcon,
  PortfolioIcon,
  WebsiteIcon,
} from "@/components/icons";
import { useProfile } from "@/hooks/use-profile";
import { useUser } from "@/hooks/use-user";

export function ProfileInfo() {
  const { data: profile, isLoading } = useProfile();
  const { user } = useUser();

  const userEmail = profile?.user?.email || user?.email || "Add your email";

  return (
    <div className="space-y-4">
      {/* Contact Info */}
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
            {isLoading ? "Loading..." : profile?.phone || "Add your phone"}
          </span>
        </div>
      </div>

      {/* Social Links */}
      <div className="flex flex-wrap items-center gap-4 sm:gap-8">
        <div className="flex items-center gap-2">
          <LinkedinIcon className="w-5 h-5" />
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
          <WebsiteIcon className="w-5 h-[18px]" />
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
          <PortfolioIcon className="w-5 h-[18px]" />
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
    </div>
  );
}
