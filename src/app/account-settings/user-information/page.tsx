"use client";

import { GoogleDrive } from "@/components/icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/hooks/use-profile";
import { Pencil } from "lucide-react";
import { FaLinkedinIn } from "react-icons/fa";
import { GiEarthAmerica } from "react-icons/gi";
import { AccountInfoModal } from "../_components/account-info-modal";
import { InfoCard, InfoCardContent } from "../_components/info-card";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";

function LoadingSkeleton() {
  return (
    <InfoCard>
      <InfoCardContent className="flex items-center gap-4">
        <Skeleton className="size-14 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-48" />
        </div>
      </InfoCardContent>
      <InfoCardContent className="space-y-2">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-3 w-40" />
      </InfoCardContent>
      <InfoCardContent className="space-y-2">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-3 w-32" />
      </InfoCardContent>
      <InfoCardContent className="space-y-2">
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-3 w-36" />
      </InfoCardContent>
    </InfoCard>
  );
}

export default function UserInformationPage() {
  const { data: profile, isLoading, error } = useProfile();

  // Derive username for display
  const displayUsername =
    profile?.username ||
    `${profile?.user.firstName?.toLowerCase() || ""}${
      profile?.user.lastName?.toLowerCase() || ""
    }`.replace(/\s+/g, "") ||
    "Not set";

  // Format phone number for display
  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return "Not provided";
    // Basic formatting - you can enhance this
    return phone;
  };

  if (error) {
    return (
      <PageWrapper>
        <div className="flex items-center justify-center py-10">
          <div className="text-center">
            <p className="text-muted-foreground mb-4">
              Failed to load profile information
            </p>
            <Button onClick={() => window.location.reload()}>Retry</Button>
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-2">
        <PageContentTitle>Account Information</PageContentTitle>
        <AccountInfoModal />
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <InfoCard>
          <InfoCardContent className="flex items-center gap-4">
            <Avatar className="size-14">
              <AvatarImage
                src={profile?.user.imageUrl || "https://github.com/shadcn.png"}
              />
              <AvatarFallback>
                {profile?.user.firstName?.[0]?.toUpperCase() || ""}
                {profile?.user.lastName?.[0]?.toUpperCase() || ""}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1">
              <p className="text-sm font-medium">Profile Picture</p>
              <p className="text-sm text-muted-foreground">
                JPEG, GIF or PNG, 1MB max.
              </p>
            </div>
          </InfoCardContent>
          <InfoCardContent className="space-y-1">
            <p className="text-sm font-medium">Email Address</p>
            <p className="text-sm text-muted-foreground">
              {profile?.user.email || "Not provided"}
            </p>
          </InfoCardContent>
          <InfoCardContent className="space-y-1">
            <p className="text-sm font-medium">Username</p>
            <p className="text-sm text-muted-foreground">{displayUsername}</p>
          </InfoCardContent>
          <InfoCardContent className="space-y-1">
            <p className="text-sm font-medium">Phone Number</p>
            <p className="text-sm text-muted-foreground">
              {formatPhoneNumber(profile?.phone)}
            </p>
          </InfoCardContent>
        </InfoCard>
      )}

      <div className="flex items-center justify-between mb-2 mt-4">
        <PageContentTitle>Profile Information</PageContentTitle>
        <Button size="sm" variant="ghost">
          <Pencil /> Edit
        </Button>
      </div>

      {isLoading ? (
        <InfoCard>
          <InfoCardContent className="flex items-center gap-4 justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="size-7 rounded-full" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-4 w-48" />
          </InfoCardContent>
          <InfoCardContent className="flex items-center gap-4 justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="size-7 rounded-full" />
              <Skeleton className="h-4 w-16" />
            </div>
            <Skeleton className="h-4 w-40" />
          </InfoCardContent>
          <InfoCardContent className="flex items-center gap-4 justify-between">
            <div className="flex items-center gap-2">
              <Skeleton className="size-7 rounded-full" />
              <Skeleton className="h-4 w-20" />
            </div>
            <Skeleton className="h-4 w-44" />
          </InfoCardContent>
        </InfoCard>
      ) : (
        <InfoCard>
          <InfoCardContent className="flex items-center gap-4 justify-between">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-full bg-[#0575B3] flex items-center justify-center">
                <FaLinkedinIn className="size-4 text-white" />
              </div>
              <p>LinkedIn</p>
            </div>
            <p>{profile?.linkedinUrl || "Not provided"}</p>
          </InfoCardContent>
          <InfoCardContent className="flex items-center gap-4 justify-between">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-full flex items-center justify-center">
                <GiEarthAmerica className="size-7 text-[#E58310]" />
              </div>
              <p>Website</p>
            </div>
            <p>{profile?.websiteUrl || "Not provided"}</p>
          </InfoCardContent>
          <InfoCardContent className="flex items-center gap-4 justify-between">
            <div className="flex items-center gap-2">
              <div className="size-7 rounded-full flex items-center justify-center">
                <GoogleDrive size={24} />
              </div>
              <p>Portfolio</p>
            </div>
            <p>{profile?.portfolioUrl || "Not provided"}</p>
          </InfoCardContent>
        </InfoCard>
      )}
    </PageWrapper>
  );
}
