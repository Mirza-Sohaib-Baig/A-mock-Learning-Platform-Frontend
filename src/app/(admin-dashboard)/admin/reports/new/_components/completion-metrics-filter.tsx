"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { CompletionMetrics } from "@/types/reports";

interface CompletionMetricsFilterProps {
  metrics: CompletionMetrics;
  onChange: (metrics: CompletionMetrics) => void;
}

export function CompletionMetricsFilter({
  metrics,
  onChange,
}: CompletionMetricsFilterProps) {
  const handleToggle = (key: keyof CompletionMetrics) => {
    onChange({
      ...metrics,
      [key]: !metrics[key],
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <Checkbox
          id="completion-course"
          checked={metrics.courseCompletion || false}
          onCheckedChange={() => handleToggle("courseCompletion")}
        />
        <Label
          htmlFor="completion-course"
          className="text-sm font-normal cursor-pointer"
        >
          Course Completion
        </Label>
      </div>
    </div>
  );
}

