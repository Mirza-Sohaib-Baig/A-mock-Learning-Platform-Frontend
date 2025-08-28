import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { InfoCard, InfoCardContent } from "../_components/info-card";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";
import { DownloadDataButton } from "./_components/download-data-button";

export default function PrivacyPage() {
  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-2">
        <PageContentTitle>Profile Privacy</PageContentTitle>
      </div>
      <InfoCard>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Public profile</p>
            <p className="text-muted-foreground">
              Make your profile visible to other users
            </p>
          </div>
          <Switch />
        </InfoCardContent>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Activity visibility</p>
            <p className="text-muted-foreground">
              Show your learning activity to other users
            </p>
          </div>
          <Switch />
        </InfoCardContent>
      </InfoCard>
      <div className="flex items-center justify-between mb-2 mt-6">
        <PageContentTitle>Data Management</PageContentTitle>
      </div>
      <InfoCard>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Download your data</p>
            <p className="text-muted-foreground">
              Get a copy of all your account data
            </p>
          </div>
          <DownloadDataButton className="w-25" />
        </InfoCardContent>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Data portability</p>
            <p className="text-muted-foreground">
              Export your data to another service
            </p>
          </div>
          <Button className="w-25">Export</Button>
        </InfoCardContent>
      </InfoCard>
    </PageWrapper>
  );
}
