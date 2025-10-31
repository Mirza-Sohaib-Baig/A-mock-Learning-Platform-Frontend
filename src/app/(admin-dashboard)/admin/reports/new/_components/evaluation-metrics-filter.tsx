"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { EvaluationMetrics } from "@/types/reports";

interface EvaluationMetricsFilterProps {
  metrics: EvaluationMetrics;
  onChange: (metrics: EvaluationMetrics) => void;
}

export function EvaluationMetricsFilter({
  metrics,
  onChange,
}: EvaluationMetricsFilterProps) {
  const handleToggle = (key: keyof EvaluationMetrics) => {
    onChange({
      ...metrics,
      [key]: !metrics[key],
    });
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <Checkbox
          id="evaluation-scores"
          checked={metrics.scores || false}
          onCheckedChange={() => handleToggle("scores")}
        />
        <Label
          htmlFor="evaluation-scores"
          className="text-sm font-normal cursor-pointer"
        >
          Scores
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox
          id="evaluation-grades"
          checked={metrics.grades || false}
          onCheckedChange={() => handleToggle("grades")}
          disabled
        />
        <Label
          htmlFor="evaluation-grades"
          className="text-sm font-normal cursor-not-allowed opacity-50"
        >
          Grades
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox
          id="evaluation-attempts"
          checked={metrics.attempts || false}
          onCheckedChange={() => handleToggle("attempts")}
        />
        <Label
          htmlFor="evaluation-attempts"
          className="text-sm font-normal cursor-pointer"
        >
          Attempts
        </Label>
      </div>
    </div>
  );
}

