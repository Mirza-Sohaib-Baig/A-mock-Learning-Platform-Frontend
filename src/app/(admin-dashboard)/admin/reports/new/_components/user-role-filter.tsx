"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { UserRole } from "@/types/reports";

interface UserRoleFilterProps {
  selectedRoles: UserRole[];
  onChange: (roles: UserRole[]) => void;
}

const USER_ROLES: { value: UserRole; label: string }[] = [
  { value: "learner", label: "Learner" },
  { value: "coach", label: "Coach" },
  { value: "instructor", label: "Instructor" },
  { value: "admin", label: "Admin" },
];

export function UserRoleFilter({ selectedRoles, onChange }: UserRoleFilterProps) {
  const handleToggle = (role: UserRole) => {
    if (selectedRoles.includes(role)) {
      onChange(selectedRoles.filter((r) => r !== role));
    } else {
      onChange([...selectedRoles, role]);
    }
  };

  return (
    <div className="space-y-3">
      {USER_ROLES.map((role) => (
        <div key={role.value} className="flex items-center space-x-2">
          <Checkbox
            id={`role-${role.value}`}
            checked={selectedRoles.includes(role.value)}
            onCheckedChange={() => handleToggle(role.value)}
          />
          <Label
            htmlFor={`role-${role.value}`}
            className="text-sm font-normal cursor-pointer"
          >
            {role.label}
          </Label>
        </div>
      ))}
    </div>
  );
}

