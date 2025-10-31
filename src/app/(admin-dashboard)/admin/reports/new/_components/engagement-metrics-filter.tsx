"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { EngagementMetrics } from "@/types/reports";

interface EngagementMetricsFilterProps {
  metrics: EngagementMetrics;
  onChange: (metrics: EngagementMetrics) => void;
}

export function EngagementMetricsFilter({
  metrics,
  onChange,
}: EngagementMetricsFilterProps) {
  const handleToggle = (key: keyof EngagementMetrics) => {
    onChange({
      ...metrics,
      [key]: !metrics[key],
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <Checkbox
          id="engagement-login-frequency"
          checked={metrics.loginFrequency || false}
          onCheckedChange={() => handleToggle("loginFrequency")}
        />
        <Label
          htmlFor="engagement-login-frequency"
          className="text-sm font-normal cursor-pointer"
        >
          Login Frequency
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox
          id="engagement-activity-hours"
          checked={metrics.activityHours || false}
          onCheckedChange={() => handleToggle("activityHours")}
        />
        <Label
          htmlFor="engagement-activity-hours"
          className="text-sm font-normal cursor-pointer"
        >
          Activity Hours
        </Label>
      </div>
    </div>
  );
}

