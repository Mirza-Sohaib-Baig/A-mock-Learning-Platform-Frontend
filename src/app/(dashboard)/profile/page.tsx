import { Header, HeaderTitle } from "@/components/header";
import React from "react";
import { Bio } from "./_components/bio";
import { EmploymentHistory } from "./_components/employment-history";
import { LearningGoals } from "./_components/learning-goals";
import { ProfileBanner } from "./_components/profile-banner";
import { ProfileSidebar } from "./_components/profile-sidebar";
import { SkillsAndInterests } from "./_components/skills-and-interests";

export default function ProfilePage() {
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
