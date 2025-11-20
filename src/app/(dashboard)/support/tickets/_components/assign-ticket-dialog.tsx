"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SupportTicket, supportApi } from "@/services/support-api";
import { toast } from "sonner";
import { useUsers } from "@/hooks/use-users";
import { isSuperadminRole } from "@/lib/role-utils";

interface AssignTicketDialogProps {
  ticket: SupportTicket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTicketAssigned: () => void;
}

export function AssignTicketDialog({
  ticket,
  open,
  onOpenChange,
  onTicketAssigned,
}: AssignTicketDialogProps) {
  const [assignedTo, setAssignedTo] = useState<string>(
    ticket.assignedTo || "unassigned"
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const { users, loading: usersLoading } = useUsers({
    page: 1,
    limit: 100, // Get first 100 users for assignment
    role: "superadmin", // Only fetch superadmins
  });

  // Filter to ensure only superadmins are shown (client-side safety check)
  // user.roles is an array of objects {id, name}, so we need to extract the names
  const superadmins = users?.filter((user) => {
    if (!user.roles || !Array.isArray(user.roles)) {
      // Check roleName as fallback
      return user.roleName === "superadmin";
    }
    const roleNames = user.roles.map((role) => 
      typeof role === "string" ? role : role.name
    );
    return isSuperadminRole(roleNames);
  }) || [];

  useEffect(() => {
    // Reset state when dialog opens
    if (open) {
      if (ticket.assignedTo) {
        setAssignedTo(ticket.assignedTo);
      } else {
        setAssignedTo("unassigned");
      }
    } else {
      // Reset when dialog closes
      setAssignedTo("unassigned");
    }
  }, [ticket.assignedTo, open]);

  const handleValueChange = (value: string) => {
    setAssignedTo(value);
  };

  const handleAssign = async () => {
    // Convert "unassigned" to null for comparison
    const currentAssigned = ticket.assignedTo || "unassigned";
    if (assignedTo === currentAssigned) {
      onOpenChange(false);
      return;
    }

    setIsUpdating(true);
    try {
      // Convert "unassigned" to undefined for the API
      const assignedToValue = assignedTo === "unassigned" ? undefined : assignedTo;
      await supportApi.updateTicket(ticket.supportTicketId, {
        assignedTo: assignedToValue,
      });
      toast.success(
        assignedToValue
          ? "Ticket assigned successfully"
          : "Ticket unassigned successfully"
      );
      onTicketAssigned();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error assigning ticket:", error);
      toast.error(
        error.response?.data?.message || "Failed to assign ticket"
      );
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Assign Ticket</DialogTitle>
          <DialogDescription>
            Assign ticket #{ticket.supportTicketId.slice(0, 8)} to a superadmin
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-[#333]">
              Assign To
            </label>
            <Select
              key={`${ticket.supportTicketId}-${open}-${assignedTo}`}
              value={assignedTo}
              onValueChange={handleValueChange}
              disabled={usersLoading}
            >
              <SelectTrigger className="w-full border-[#E4E4E4] text-[#333]">
                <SelectValue placeholder={usersLoading ? "Loading superadmins..." : "Select superadmin"} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="unassigned">Unassigned</SelectItem>
                {superadmins.length === 0 && !usersLoading ? (
                  <SelectItem value="no-superadmins" disabled>
                    No superadmins found
                  </SelectItem>
                ) : (
                  superadmins.map((user) => {
                    // Use userId if available, otherwise use id
                    const userId = user.userId || user.id;
                    return (
                      <SelectItem key={userId} value={userId}>
                        {user.name || user.fullName || user.email}
                      </SelectItem>
                    );
                  })
                )}
              </SelectContent>
            </Select>
          </div>
        </div>
        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isUpdating}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleAssign}
            disabled={isUpdating || (assignedTo === (ticket.assignedTo || "unassigned"))}
          >
            {isUpdating ? "Assigning..." : assignedTo === "unassigned" ? "Unassign" : "Assign"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

