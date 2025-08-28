"use client";

import { ThemeToggleSwitch } from "@/components/theme-toggle-switch";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { Moon, Sun } from "lucide-react";
import { InfoCard, InfoCardContent } from "../_components/info-card";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";

export default function SitePreferencesPage() {
  const { error } = useThemeToggle();

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-2">
        <PageContentTitle>Site Preferences</PageContentTitle>
      </div>

      {error && (
        <div className="mb-4 p-3 rounded-md bg-destructive/10 border border-destructive/20">
          <p className="text-sm text-destructive">
            <span className="font-medium">Theme sync error:</span> {error}
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Your theme preference is saved locally but couldn't sync with the
            server.
          </p>
        </div>
      )}

      <InfoCard>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Dark Mode</p>
            <p className="text-muted-foreground">
              Enable dark mode for a more comfortable experience
            </p>
          </div>
          <ThemeToggleSwitch />
        </InfoCardContent>
        <InfoCardContent>
          <p className="font-medium mb-2">Theme Preview</p>
          <div className="grid grid-cols-2 gap-2">
            {/* light theme */}
            <div className="border rounded-md p-4 space-y-3 border-primary bg-white">
              <div className="flex items-center gap-2">
                <Sun className={"text-primary"} />
                <p className={"text-black"}>Light</p>
              </div>
              <div className="h-2 rounded bg-gradient-faded"></div>
              <div className="h-2 rounded bg-gradient-faded w-1/2"></div>
            </div>
            {/* dark theme */}
            <div className="border rounded-md p-4 space-y-3 text-white border-primary bg-black">
              <div className="flex items-center gap-2">
                <Moon className={"text-white"} />
                <p className={"text-white"}>Dark</p>
              </div>
              <div className={`h-2 rounded ${"bg-primary"}`}></div>
              <div className={`h-2 rounded w-1/2 ${"bg-primary/50"}`}></div>
            </div>
          </div>
        </InfoCardContent>
      </InfoCard>
    </PageWrapper>
  );
}
