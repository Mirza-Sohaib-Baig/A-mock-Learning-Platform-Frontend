import { Switch } from "@/components/ui/switch";
import { Moon, Sun } from "lucide-react";
import { InfoCard, InfoCardContent } from "../_components/info-card";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";

export default function SitePreferencesPage() {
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
          <Switch />
        </InfoCardContent>
        <InfoCardContent>
          <p className="font-medium mb-2">Theme Preview</p>
          <div className="grid grid-cols-2 gap-2">
            {/* light theme */}
            <div className="border border-primary bg-white rounded-md p-4 space-y-3">
              <div className="flex items-center gap-2">
                <Sun className="text-primary" />
                <p>Light</p>
              </div>
              <div className="h-2 rounded bg-gradient-faded"></div>
              <div className="h-2 rounded bg-gradient-faded w-1/2"></div>
            </div>
            {/* dark theme */}
            <div className="border border-primary bg-black rounded-md p-4 space-y-3 text-white">
              <div className="flex items-center gap-2">
                <Moon className="text-white" />
                <p>Dark</p>
              </div>
              <div className="h-2 rounded bg-primary"></div>
              <div className="h-2 rounded bg-primary/50 w-1/2"></div>
            </div>
          </div>
        </InfoCardContent>
      </InfoCard>
    </PageWrapper>
  );
}
