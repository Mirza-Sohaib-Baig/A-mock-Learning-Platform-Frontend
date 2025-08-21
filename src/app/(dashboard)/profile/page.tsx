import { Header, HeaderTitle } from "@/components/header";
import React from "react";
import { ProfileBanner } from "./_components/profile-banner";
import { UserInfo } from "./_components/uer-info";
import { ProfileSidebar } from "./_components/profile-sidebar";
import { Bio } from "./_components/bio";
import { SkillsAndInterests } from "./_components/skills-and-interests";
import { LearningGoals } from "./_components/learning-goals";
import { EmploymentHistory } from "./_components/employment-history";

export default function ProfilePage() {
  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>User Profile</HeaderTitle>
      </Header>
      <div className="flex flex-col lg:flex-row px-4 sm:px-6 min-h-full gap-6">
        <div className="flex-1 space-y-5 pt-4">
          <ProfileBanner />
          <UserInfo />
          <Bio />
          <SkillsAndInterests />
          <LearningGoals />
          <EmploymentHistory />
        </div>
        <div className="w-full lg:w-[406px] border-t lg:border-t-0 lg:border-l border-[#E4E4E4] bg-white">
          <ProfileSidebar />
        </div>
      </div>
    </React.Fragment>
  );
}
