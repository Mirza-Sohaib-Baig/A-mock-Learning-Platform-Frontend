import { Header, HeaderTitle } from "@/components/header";
import React from "react";
import { ProfileBanner } from "./_components/profile-banner";
import { UserInfo } from "./_components/uer-info";

export default function ProfilePage() {
  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>User Profile</HeaderTitle>
      </Header>
      <div className="grid grid-cols-8 px-6 min-h-full">
        <div className="col-span-6 pr-6 pt-4">
          <ProfileBanner />
          <UserInfo />
        </div>
        <div className="col-span-2 border-l pl-6">profile right</div>
      </div>
    </React.Fragment>
  );
}
