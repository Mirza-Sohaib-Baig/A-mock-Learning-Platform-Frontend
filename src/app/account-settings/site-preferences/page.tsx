"use client";

import { ThemeToggleSwitch } from "@/components/theme-toggle-switch";
import { useThemeToggle } from "@/hooks/use-theme-toggle";
import { Moon, Sun } from "lucide-react";
import { InfoCard, InfoCardContent } from "../_components/info-card";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";

export default function SitePreferencesPage() {
  const { isDarkMode, mounted } = useThemeToggle();

  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-2">
        <PageContentTitle>Site Preferences</PageContentTitle>
      </div>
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
            <div
              className={`border rounded-md p-4 space-y-3 ${
                mounted && !isDarkMode
                  ? "border-primary bg-white"
                  : "border-gray-300 bg-white opacity-60"
              }`}
            >
              <div className="flex items-center gap-2">
                <Sun
                  className={
                    mounted && !isDarkMode ? "text-primary" : "text-gray-400"
                  }
                />
                <p
                  className={
                    mounted && !isDarkMode ? "text-black" : "text-gray-500"
                  }
                >
                  Light
                </p>
              </div>
              <div className="h-2 rounded bg-gradient-faded"></div>
              <div className="h-2 rounded bg-gradient-faded w-1/2"></div>
            </div>
            {/* dark theme */}
            <div
              className={`border rounded-md p-4 space-y-3 text-white ${
                mounted && isDarkMode
                  ? "border-primary bg-black"
                  : "border-gray-600 bg-gray-800 opacity-60"
              }`}
            >
              <div className="flex items-center gap-2">
                <Moon
                  className={
                    mounted && isDarkMode ? "text-white" : "text-gray-400"
                  }
                />
                <p
                  className={
                    mounted && isDarkMode ? "text-white" : "text-gray-400"
                  }
                >
                  Dark
                </p>
              </div>
              <div
                className={`h-2 rounded ${
                  mounted && isDarkMode ? "bg-primary" : "bg-gray-600"
                }`}
              ></div>
              <div
                className={`h-2 rounded w-1/2 ${
                  mounted && isDarkMode ? "bg-primary/50" : "bg-gray-600/50"
                }`}
              ></div>
            </div>
          </div>
        </InfoCardContent>
      </InfoCard>
    </PageWrapper>
  );
}
