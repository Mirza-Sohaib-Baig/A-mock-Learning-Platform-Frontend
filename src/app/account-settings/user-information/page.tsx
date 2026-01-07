"use client";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useProfile } from "@/hooks/use-profile";
import { useUser } from "@/hooks/use-user";
import { AccountInfoModal } from "../_components/account-info-modal";
import { InfoCard, InfoCardContent } from "../_components/info-card";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";
import { UploadableAvatar } from "../_components/uploadable-avatar";
import { usePermission } from "@/hooks/use-permission";

function LoadingSkeleton() {
  return (
    <InfoCard>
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
  const user = useUser((state) => state.user);
  const { canEdit } = usePermission("Users", "Profile");
  
  // Check if user is admin
  const learnerRoles = ["Learner", "Student", "learner", "student"];
  const isAdmin = user ? !learnerRoles.some(role => user.roles.includes(role)) : false;
  
  // Derive username for display - check user.username first (from backend), then profile.username (backwards compat)
  const displayUsername = (() => {
    // Check user.username first (backend returns it here)
    if (profile?.user?.username && profile.user.username.trim() !== "") {
      return profile.user.username;
    }
    // Fallback to top-level username (for backwards compatibility)
    if (profile?.username && profile.username.trim() !== "") {
      return profile.username;
    }
    // Fallback to firstName+lastName only if username is truly missing
    const derived = `${profile?.user.firstName?.toLowerCase() || ""}${
      profile?.user.lastName?.toLowerCase() || ""
    }`.replace(/\s+/g, "");
    return derived || "Not set";
  })();
  
  // Debug logging
  console.log("User Information Page - Username display:", {
    userUsername: profile?.user?.username,
    profileUsername: profile?.username,
    displayUsername,
    firstName: profile?.user.firstName,
    lastName: profile?.user.lastName,
  });

  // Format phone number for display
  const formatPhoneNumber = (phone?: string) => {
    if (!phone) return "Not provided";
    // Basic formatting - you can enhance this
    return phone;
  };

  // Format timezone for display
  const formatTimezone = (timezone?: string) => {
    if (!timezone) return "Not set";
    
    // Map timezone values to display names
    const timezoneMap: Record<string, string> = {
      "America/New_York": "Eastern Time (ET)",
      "America/Chicago": "Central Time (CT)",
      "America/Los_Angeles": "Pacific Time (PT)",
    };
    
    return timezoneMap[timezone] || timezone;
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
        {canEdit && <AccountInfoModal />}
      </div>

      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <InfoCard>
          <InfoCardContent className="flex items-center gap-4">
            <UploadableAvatar
              imageUrl={profile?.user.imageUrl}
              firstName={profile?.user.firstName}
              lastName={profile?.user.lastName}
              size="md"
            />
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
          
          {/* Timezone - Show for all users */}
          <InfoCardContent className="space-y-1">
            <p className="text-sm font-medium">Preferred Timezone</p>
            <p className="text-sm text-muted-foreground">
              {formatTimezone(profile?.timezone)}
            </p>
          </InfoCardContent>
        </InfoCard>
      )}

    </PageWrapper>
  );
}
