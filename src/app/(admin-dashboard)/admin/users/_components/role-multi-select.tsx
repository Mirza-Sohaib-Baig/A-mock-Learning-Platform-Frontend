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

interface Role {
  id: string;
  name?: string;
}

interface RoleMultiSelectProps {
  roles: Role[];
  selectedIds: string[];
  onSelectionChange: (ids: string[]) => void;
  disabled?: boolean;
  error?: string;
  placeholder?: string;
}

export function RoleMultiSelect({
  roles,
  selectedIds,
  onSelectionChange,
  disabled = false,
  error,
  placeholder = "Select roles",
}: RoleMultiSelectProps) {
  const [open, setOpen] = useState(false);

  const handleRoleToggle = (roleId: string) => {
    if (disabled) return;

    const isCurrentlySelected = selectedIds.includes(roleId);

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
    return role.name || "Unnamed Role";
  };

  const selectedRoles = roles.filter((role) => selectedIds.includes(role.id));

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          disabled={disabled}
          className={`w-full justify-between text-left font-normal min-h-[40px] h-auto py-2 ${
            error
              ? "border-red-500 focus:border-red-500 focus:ring-red-500"
              : "border-[#E4E4E4] dark:border-border"
          } ${!selectedRoles.length ? "text-muted-foreground" : ""}`}
        >
          <div className="flex flex-wrap gap-1 flex-1 min-w-0 max-h-[80px] overflow-y-auto pr-2">
            {selectedRoles.length === 0 ? (
              <span className="text-sm text-[#989898] dark:text-muted-foreground">{placeholder}</span>
            ) : (
              selectedRoles.map((role) => (
                <span
                  key={role.id}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-xs whitespace-nowrap"
                >
                  {getRoleDisplayName(role)}
                  {!disabled && (
                    <X
                      className="h-3 w-3 cursor-pointer hover:text-blue-900 dark:hover:text-blue-100"
                      onClick={(e) => handleRemove(role.id, e)}
                    />
                  )}
                </span>
              ))
            )}
          </div>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-full p-0" align="start">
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
              .filter((role) => role.id) // Only show roles with valid id
              .map((role) => {
                const roleId = role.id;
                const isSelected = selectedIds.includes(roleId);

                return (
                  <div
                    key={roleId}
                    className={`flex items-center space-x-2 p-2 rounded hover:bg-gray-50 dark:hover:bg-gray-800 ${
                      disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
                    }`}
                    onClick={() => !disabled && handleRoleToggle(roleId)}
                  >
                    <Checkbox
                      checked={isSelected}
                      disabled={disabled}
                      onCheckedChange={() => !disabled && handleRoleToggle(roleId)}
                      className="w-4 h-4"
                    />
                    <label
                      className={`text-sm flex-1 ${
                        disabled ? "cursor-not-allowed" : "cursor-pointer"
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

