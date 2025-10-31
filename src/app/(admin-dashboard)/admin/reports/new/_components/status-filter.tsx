"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { UserStatus, EnrollmentStatus } from "@/types/reports";

interface StatusFilterProps {
  selectedStatuses: (UserStatus | EnrollmentStatus)[];
  onChange: (statuses: (UserStatus | EnrollmentStatus)[]) => void;
}

const STATUSES: { value: UserStatus | EnrollmentStatus; label: string }[] = [
  { value: "active", label: "Active" },
  { value: "inactive", label: "Inactive" },
  { value: "completed", label: "Completed" },
  { value: "enrolled", label: "InProgress" }, // Display as InProgress to match mockup
];

export function StatusFilter({ selectedStatuses, onChange }: StatusFilterProps) {
  const handleToggle = (status: UserStatus | EnrollmentStatus) => {
    if (selectedStatuses.includes(status)) {
      onChange(selectedStatuses.filter((s) => s !== status));
    } else {
      onChange([...selectedStatuses, status]);
    }
  };

  return (
    <div className="space-y-3">
      {STATUSES.map((status) => (
        <div key={status.value} className="flex items-center space-x-2">
          <Checkbox
            id={`status-${status.value}`}
            checked={selectedStatuses.includes(status.value)}
            onCheckedChange={() => handleToggle(status.value)}
          />
          <Label
            htmlFor={`status-${status.value}`}
            className="text-sm font-normal cursor-pointer"
          >
            {status.label}
          </Label>
        </div>
      ))}
    </div>
  );
}

