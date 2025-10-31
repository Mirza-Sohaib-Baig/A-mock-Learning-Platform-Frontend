"use client";

import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { useOrganizations } from "@/hooks/use-organizations";
import { ScrollArea } from "@/components/ui/scroll-area";

interface OrganizationFilterProps {
  selectedOrgIds: string[];
  onChange: (orgIds: string[]) => void;
}

export function OrganizationFilter({
  selectedOrgIds,
  onChange,
}: OrganizationFilterProps) {
  const { data: organizationsResponse, isLoading } = useOrganizations();
  
  const organizations = organizationsResponse?.data?.organizations || [];

  const handleToggle = (orgId: string) => {
    if (selectedOrgIds.includes(orgId)) {
      onChange(selectedOrgIds.filter((id) => id !== orgId));
    } else {
      onChange([...selectedOrgIds, orgId]);
    }
  };

  return (
    <div className="space-y-3">
      {isLoading ? (
        <div className="text-sm text-gray-500">Loading organizations...</div>
      ) : organizations.length === 0 ? (
        <div className="text-sm text-gray-500">No organizations found</div>
      ) : (
        <ScrollArea className="h-[150px] pr-3">
          <div className="space-y-2">
            {organizations.map((org) => (
              <div key={org.organizationId} className="flex items-center space-x-2">
                <Checkbox
                  id={`org-${org.organizationId}`}
                  checked={selectedOrgIds.includes(org.organizationId)}
                  onCheckedChange={() => handleToggle(org.organizationId)}
                />
                <Label
                  htmlFor={`org-${org.organizationId}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {org.name}
                </Label>
              </div>
            ))}
          </div>
        </ScrollArea>
      )}
    </div>
  );
}

