import React, { memo } from "react";

interface OverviewCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

export const OverviewCard = memo<OverviewCardProps>(
  ({ icon, label, value }) => {
    return (
      <div
        data-slot="card"
        className="bg-card text-card-foreground p-3 border flex flex-col items-center justify-center gap-3 rounded-xl"
      >
        {icon}
        <div className="flex flex-col items-center justify-center">
          <span className="text-xl font-semibold">{value}</span>
          <span className="text-sm text-muted-foreground">{label}</span>
        </div>
      </div>
    );
  }
);

OverviewCard.displayName = "OverviewCard";
