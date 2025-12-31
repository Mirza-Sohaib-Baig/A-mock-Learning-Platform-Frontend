"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useOrganizations } from "@/hooks/use-organizations";
import { useAssignToOrganizations } from "@/hooks/use-rq-resilience-assessment";
import { RQResilienceAssessment } from "@/types/rq-resilience";
import { Check, ChevronsUpDown, Loader2, X } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

interface AssignOrganizationsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assessment: RQResilienceAssessment | null;
  onAssigned?: () => void;
}

export function AssignOrganizationsModal({
  open,
  onOpenChange,
  assessment,
  onAssigned,
}: AssignOrganizationsModalProps) {
  const [selectedOrgIds, setSelectedOrgIds] = useState<string[]>([]);
  const [organizationsOpen, setOrganizationsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const { data: organizationsResponse, isLoading: isLoadingOrganizations } =
    useOrganizations({
      search: searchTerm || undefined,
      limit: 100, // Get more organizations
    });

  const assignMutation = useAssignToOrganizations();

  const organizations = organizationsResponse?.organizations || [];

  const handleToggle = (orgId: string) => {
    if (selectedOrgIds.includes(orgId)) {
      setSelectedOrgIds(selectedOrgIds.filter((id) => id !== orgId));
    } else {
      setSelectedOrgIds([...selectedOrgIds, orgId]);
    }
  };

  const handleAssign = async () => {
    if (!assessment || selectedOrgIds.length === 0) {
      toast.error("Please select at least one organization");
      return;
    }

    try {
      // Assign to all selected organizations in a single request
      await assignMutation.mutateAsync({
        assessmentId: assessment.assessmentId,
        organizationIds: selectedOrgIds,
      });

      setSelectedOrgIds([]);
      onOpenChange(false);
      onAssigned?.();
    } catch (error) {
      // Error is already handled in the mutation
      console.error("Failed to assign assessment:", error);
    }
  };

  const handleClose = () => {
    setSelectedOrgIds([]);
    setSearchTerm("");
    setOrganizationsOpen(false);
    onOpenChange(false);
  };

  const selectedOrganizations = organizations.filter((org) =>
    selectedOrgIds.includes(org.organizationId)
  );

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Assign Assessment to Organizations</DialogTitle>
          <DialogDescription>
            Select one or more organizations to assign &quot;
            {assessment?.title}&quot; to.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          {/* Selected Organizations Display */}
          {selectedOrgIds.length > 0 && (
            <div className="space-y-2">
              <Label className="text-sm font-medium">Selected Organizations</Label>
              <div className="flex flex-wrap gap-2 p-3 border border-gray-200 rounded-md min-h-[60px]">
                {selectedOrganizations.map((org) => (
                  <Badge
                    key={org.organizationId}
                    variant="secondary"
                    className="flex items-center gap-1 px-2 py-1"
                  >
                    {org.name}
                    <button
                      type="button"
                      onClick={() => handleToggle(org.organizationId)}
                      className="ml-1 hover:bg-gray-200 dark:hover:bg-muted rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Organizations Multiselect */}
          <div className="space-y-2">
            <Label className="text-sm font-medium">Select Organizations</Label>
            <Popover open={organizationsOpen} onOpenChange={setOrganizationsOpen}>
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  role="combobox"
                  aria-expanded={organizationsOpen}
                  className="w-full justify-between h-12 border-gray-200 hover:border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  {selectedOrgIds.length > 0
                    ? `${selectedOrgIds.length} organization${
                        selectedOrgIds.length === 1 ? "" : "s"
                      } selected`
                    : "Select organizations..."}
                  <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
              </PopoverTrigger>
              <PopoverContent
                className="w-full p-0 shadow-lg border-gray-200"
                align="start"
              >
                <Command shouldFilter={false}>
                  <CommandInput
                    placeholder="Search organizations..."
                    value={searchTerm}
                    onValueChange={setSearchTerm}
                  />
                  <CommandList>
                    <CommandEmpty>
                      {isLoadingOrganizations
                        ? "Loading organizations..."
                        : "No organizations found."}
                    </CommandEmpty>
                    <CommandGroup>
                      {isLoadingOrganizations ? (
                        <div className="text-center text-gray-500 dark:text-muted-foreground py-4">
                          <Loader2 className="h-4 w-4 animate-spin mx-auto mb-2" />
                          Loading organizations...
                        </div>
                      ) : organizations.length === 0 ? (
                        <div className="text-center text-gray-500 dark:text-muted-foreground py-4">
                          No organizations available
                        </div>
                      ) : (
                        <ScrollArea className="h-[300px]">
                          {organizations.map((org) => (
                            <CommandItem
                              key={org.organizationId}
                              value={`${org.name} ${org.organizationId}`}
                              onSelect={() => {
                                handleToggle(org.organizationId);
                              }}
                              className="flex items-center gap-2 cursor-pointer"
                            >
                              <div className="flex items-center gap-2 flex-1">
                                <div className="flex items-center justify-center w-4 h-4">
                                  {selectedOrgIds.includes(org.organizationId) ? (
                                    <Check className="h-4 w-4 text-blue-600" />
                                  ) : (
                                    <div className="w-4 h-4 border-2 border-gray-300 rounded" />
                                  )}
                                </div>
                                <span>{org.name}</span>
                              </div>
                            </CommandItem>
                          ))}
                        </ScrollArea>
                      )}
                    </CommandGroup>
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={assignMutation.isPending}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAssign}
            disabled={assignMutation.isPending || selectedOrgIds.length === 0}
          >
            {assignMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Assigning...
              </>
            ) : (
              `Assign to ${selectedOrgIds.length || ""} Organization${
                selectedOrgIds.length === 1 ? "" : "s"
              }`
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

