"use client";

import { Header, HeaderTitle } from "@/components/header";
import React from "react";
import { Bio } from "./_components/bio";
import { EmploymentHistory } from "./_components/employment-history";
import { LearningGoals } from "./_components/learning-goals";
import { ProfileBanner } from "./_components/profile-banner";
import { ProfileSidebar } from "./_components/profile-sidebar";
import { SkillsAndInterests } from "./_components/skills-and-interests";
import { useAuth } from "@/hooks/use-auth";
import { useSidebar } from "@/hooks/use-sidebar";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { hasWhoamiPermission } from "@/lib/whoami-permissions";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { getDashboardRouteFromWhoami } from "@/lib/whoami-permissions";

export default function ProfilePage() {
  const { whoamiUser, isLoading, isAuthenticated } = useAuth();
  const { selectedRoleId } = useSidebar();
  const router = useRouter();

  // Check if user has Users.Profile.View permission
  const hasViewPermission = whoamiUser
    ? hasWhoamiPermission(whoamiUser, "Users", "Profile", "View", selectedRoleId)
    : false;

  // Redirect if no permission
  useEffect(() => {
    if (!isLoading && isAuthenticated && whoamiUser && !hasViewPermission) {
      const dashboardRoute = getDashboardRouteFromWhoami(whoamiUser, selectedRoleId);
      if (dashboardRoute) {
        router.push(dashboardRoute);
      } else {
        router.push("/home");
      }
    }
  }, [isLoading, isAuthenticated, whoamiUser, hasViewPermission, router, selectedRoleId]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  if (!isAuthenticated || !whoamiUser) {
    return null;
  }

  if (!hasViewPermission) {
    return <LoadingSpinner />;
  }
  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>User Profile</HeaderTitle>
      </Header>
      <div className="flex flex-col lg:flex-row px-4 sm:px-6 min-h-full gap-6">
        <div className="flex-1 space-y-5 pt-4">
          <ProfileBanner />
          <Bio />
          <SkillsAndInterests />
          <LearningGoals />
          <EmploymentHistory />
        </div>
        <div className="w-full lg:w-[406px] border-t lg:border-t-0 lg:border-l border-input bg-background">
          <ProfileSidebar />
        </div>
      </div>
    </React.Fragment>
  );
}
