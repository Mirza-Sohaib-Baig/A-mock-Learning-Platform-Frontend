"use client";

import { Header, HeaderTitle } from "@/components/header";
import { cn } from "@/lib/utils";
import Image from "next/image";
import React from "react";
import { BackButton } from "./_components/back-button";
import { SideMenues } from "./_components/side-menues";
import { WhoamiRouteGuard } from "@/components/guards/whoami-route-guard";

export default function AccountSettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WhoamiRouteGuard
      module="Users"
      functionName="Profile"
      action="View"
    >
      <div className="flex min-h-svh relative">
        <aside className="sticky top-0 left-0 h-svh w-64 bg-tertiary p-4">
          <div className="relative h-15 w-50 mb-4">
            <Image
              src="/images/logo.png"
              alt="logo"
              className={cn("py-4 px-6 w-full")}
              fill
              priority
            />
          </div>
          <BackButton />
          <div className="flex flex-col gap-2 mt-4">
            <SideMenues />
          </div>
        </aside>
        <main className="flex-1">
          <Header>
            <HeaderTitle>Account Settings</HeaderTitle>
          </Header>
          {children}
        </main>
      </div>
    </WhoamiRouteGuard>
  );
}
