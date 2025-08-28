import { LearningGoals } from "./learning-goals";
import { ProfileCompletionCard } from "./profile-completion-card";
import { QuickStatsCard } from "./quick-stats-card";

export function PageWrapper({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-12 gap-4 min-h-[calc(100vh-3.5rem)] overflow-y-auto">
      <div className="lg:col-span-9 col-span-12 px-6 py-4">{children}</div>
      <div className="lg:col-span-3 col-span-12 p-6 border-l space-y-4">
        {/* profile completion */}
        <ProfileCompletionCard />
        {/* Quick stats */}
        <QuickStatsCard />
        {/* learning goal */}
        <div className="space-y-2">
          <p className="font-semibold mb-2">Set a weekly learning goal</p>
          <p className="text-sm text-muted-foreground">
            Setting a goal gives you direction and helps you stay on track — and
            you can update it anytime.
          </p>
          <LearningGoals />
        </div>
      </div>
    </div>
  );
}

export function PageContentTitle({ children }: { children: React.ReactNode }) {
  return <h4 className="text-base font-semibold">{children}</h4>;
}
