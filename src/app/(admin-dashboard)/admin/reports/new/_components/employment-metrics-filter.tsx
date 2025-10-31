"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { EmploymentMetrics } from "@/types/reports";

interface EmploymentMetricsFilterProps {
  metrics: EmploymentMetrics;
  onChange: (metrics: EmploymentMetrics) => void;
}

export function EmploymentMetricsFilter({
  metrics,
  onChange,
}: EmploymentMetricsFilterProps) {
  const handleToggle = (key: keyof EmploymentMetrics) => {
    onChange({
      ...metrics,
      [key]: !metrics[key],
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <Checkbox
          id="employment-status"
          checked={metrics.employmentStatus || false}
          onCheckedChange={() => handleToggle("employmentStatus")}
        />
        <Label
          htmlFor="employment-status"
          className="text-sm font-normal cursor-pointer"
        >
          Employment Status
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox
          id="employment-wages"
          checked={metrics.wages || false}
          onCheckedChange={() => handleToggle("wages")}
        />
        <Label
          htmlFor="employment-wages"
          className="text-sm font-normal cursor-pointer"
        >
          Wage Before/After
        </Label>
      </div>
    </div>
  );
}

