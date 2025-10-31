"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { AssessmentType } from "@/types/reports";

interface AssessmentTypeFilterProps {
  selectedTypes: AssessmentType[];
  onChange: (types: AssessmentType[]) => void;
}

const ASSESSMENT_TYPES: { value: AssessmentType; label: string }[] = [
  { value: "pre_assessment", label: "Pre Assessment" },
  { value: "post_assessment", label: "Post Assessment" },
  { value: "rq", label: "RQ" },
  { value: "proctored", label: "Proctored" },
  { value: "practicum", label: "Practicum" },
  { value: "quiz", label: "Quiz" },
];

export function AssessmentTypeFilter({
  selectedTypes,
  onChange,
}: AssessmentTypeFilterProps) {
  const handleToggle = (type: AssessmentType) => {
    if (selectedTypes.includes(type)) {
      onChange(selectedTypes.filter((t) => t !== type));
    } else {
      onChange([...selectedTypes, type]);
    }
  };

  return (
    <div className="space-y-3">
      {ASSESSMENT_TYPES.map((type) => (
        <div key={type.value} className="flex items-center space-x-2">
          <Checkbox
            id={`assessment-${type.value}`}
            checked={selectedTypes.includes(type.value)}
            onCheckedChange={() => handleToggle(type.value)}
          />
          <Label
            htmlFor={`assessment-${type.value}`}
            className="text-sm font-normal cursor-pointer"
          >
            {type.label}
          </Label>
        </div>
      ))}
    </div>
  );
}

