"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ChevronDown, X } from "lucide-react";
import { toast } from "sonner";

interface Role {
  id: string;
  name?: string;
  persona?: string;
}

interface BaseRoleMultiSelectProps {
  roles: Role[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  disabled?: boolean;
  error?: string;
}

export function BaseRoleMultiSelect({
  roles,
  selectedIds,
  onSelectionChange,
  disabled = false,
  error,
}: BaseRoleMultiSelectProps) {
  const [open, setOpen] = useState(false);

  // Find learner role (case-insensitive)
  const learnerRole = roles.find((role) => {
    const roleName = (role.name || role.persona || "").toLowerCase();
    return roleName === "learner";
  });

  const learnerRoleId = learnerRole?.id;

  // Check if learner is selected
  const isLearnerSelected = learnerRoleId ? selectedIds.includes(learnerRoleId) : false;
  
  // Check if any non-learner role is selected
  const hasNonLearnerSelected = selectedIds.some(
    (id) => id !== learnerRoleId && id !== ""
  );

  const handleRoleToggle = (roleId: string) => {
    if (disabled) return;

    const isCurrentlySelected = selectedIds.includes(roleId);
    const isLearner = roleId === learnerRoleId;

    // Validation logic
    if (isLearner && !isCurrentlySelected) {
      // User is trying to select learner
      if (hasNonLearnerSelected) {
        // Error: Can't select learner with other roles
        toast.error("Learner k sath kese ko select nahi kr saktay");
        return;
      }
    } else if (!isLearner && !isCurrentlySelected) {
      // User is trying to select a non-learner role
      if (isLearnerSelected) {
        // Error: Can't select other roles with learner
        toast.error("Learner k sath kese ko select nahi kr saktay");
        return;
      }
    }

    // Update selection
    if (isCurrentlySelected) {
      onSelectionChange(selectedIds.filter((id) => id !== roleId));
    } else {
      onSelectionChange([...selectedIds, roleId]);
    }
  };

  const handleRemove = (roleId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onSelectionChange(selectedIds.filter((id) => id !== roleId));
  };

  const getRoleDisplayName = (role: Role) => {
    const roleName = role.name || role.persona || role.id;
    return roleName.charAt(0).toUpperCase() + roleName.slice(1);
  };

  const selectedRoles = roles.filter((role) => selectedIds.includes(role.id || ""));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={`w-full h-9 justify-between text-left font-normal ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-500"
              : "border-gray-300 focus:border-blue-500 focus:ring-blue-500"
          } ${!selectedRoles.length ? "text-muted-foreground" : ""}`}
        >
          <div className="flex flex-wrap gap-1 flex-1 min-w-0">
            {selectedRoles.length === 0 ? (
              <span className="text-sm text-gray-400">Select base roles</span>
            ) : (
              selectedRoles.map((role) => (
                <span
                  key={role.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-700 text-xs"
                >
                  {getRoleDisplayName(role)}
                  {!disabled && (
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-blue-900"
                      onClick={(e) => handleRemove(role.id!, e)}
                    />
                  )}
                </span>
              ))
            )}
          </div>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[338px] p-0" align="start">
        <div 
          className="max-h-[300px] overflow-y-auto p-2 overscroll-contain"
          style={{ 
            scrollBehavior: 'smooth',
            WebkitOverflowScrolling: 'touch'
          }}
          onWheel={(e) => {
            e.stopPropagation();
          }}
        >
          {roles.length === 0 ? (
            <div className="px-2 py-1.5 text-sm text-gray-500 dark:text-muted-foreground">
              No roles available
            </div>
          ) : (
            roles
              .filter((role) => role.id) // Only show roles with valid UUID id
              .map((role) => {
                const roleId = role.id!;
                const isSelected = selectedIds.includes(roleId);
                const isLearner = roleId === learnerRoleId;
                const isDisabled = 
                  disabled || 
                  (isLearner && hasNonLearnerSelected) || 
                  (!isLearner && isLearnerSelected);

                return (
                  <div
                    key={roleId}
                    className={`flex items-center space-x-2 p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 ${
                      isDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                    }`}
                    onClick={() => !isDisabled && handleRoleToggle(roleId)}
                  >
                    <Checkbox
                      checked={isSelected}
                      disabled={isDisabled}
                      onCheckedChange={() => !isDisabled && handleRoleToggle(roleId)}
                      className="w-4 h-4"
                    />
                    <label
                      className={`text-sm flex-1 ${
                        isDisabled ? "cursor-not-allowed" : "cursor-pointer"
                      }`}
                    >
                      {getRoleDisplayName(role)}
                    </label>
                  </div>
                );
              })
          )}
        </div>
      </PopoverContent>
      {error && (
        <p className="mt-1 text-sm text-red-600">{error}</p>
      )}
    </Popover>
  );
}

