import { Switch } from "@/components/ui/switch";
import { InfoCard, InfoCardContent } from "../_components/info-card";
import { PageContentTitle, PageWrapper } from "../_components/page-wrapper";

export default function NotificationsPage() {
  return (
    <PageWrapper>
      <div className="flex items-center justify-between mb-2">
        <PageContentTitle>Notifications</PageContentTitle>
      </div>
      <InfoCard>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Email Notifications</p>
            <p className="text-muted-foreground">
              Receive notifications via email
            </p>
          </div>
          <Switch />
        </InfoCardContent>
      </InfoCard>

      <div className="flex items-center justify-between mb-2 mt-6">
        <PageContentTitle>Notification Types</PageContentTitle>
      </div>
      <InfoCard>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Course Updates</p>
            <p className="text-muted-foreground">
              New lessons, announcements, and course changes
            </p>
          </div>
          <Switch />
        </InfoCardContent>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Assignment Reminders</p>
            <p className="text-muted-foreground">
              Reminders about upcoming assignments and deadlines
            </p>
          </div>
          <Switch />
        </InfoCardContent>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">Grade Alerts</p>
            <p className="text-muted-foreground">
              Notifications when grades are posted
            </p>
          </div>
          <Switch />
        </InfoCardContent>
        <InfoCardContent className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="font-medium">System Announcements</p>
            <p className="text-muted-foreground">
              Important system updates and maintenance notices
            </p>
          </div>
          <Switch />
        </InfoCardContent>
      </InfoCard>
    </PageWrapper>
  );
}
