"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { DemographicMetrics } from "@/types/reports";

interface DemographicsFilterProps {
  metrics: DemographicMetrics;
  onChange: (metrics: DemographicMetrics) => void;
}

/**
 * Demographics filter - All options are disabled as per requirements
 * These fields don't exist in the current database schema
 */
export function DemographicsFilter({
  metrics,
  onChange,
}: DemographicsFilterProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <Checkbox id="demographics-age" checked={false} disabled />
        <Label
          htmlFor="demographics-age"
          className="text-sm font-normal cursor-not-allowed opacity-50"
        >
          Age
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox id="demographics-gender" checked={false} disabled />
        <Label
          htmlFor="demographics-gender"
          className="text-sm font-normal cursor-not-allowed opacity-50"
        >
          Gender
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox id="demographics-ethnicity" checked={false} disabled />
        <Label
          htmlFor="demographics-ethnicity"
          className="text-sm font-normal cursor-not-allowed opacity-50"
        >
          Ethnicity
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <Checkbox id="demographics-region" checked={false} disabled />
        <Label
          htmlFor="demographics-region"
          className="text-sm font-normal cursor-not-allowed opacity-50"
        >
          Region
        </Label>
      </div>
    </div>
  );
}

