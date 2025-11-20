"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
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
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SupportTicket, supportApi, Attachment } from "@/services/support-api";
import { toast } from "sonner";
import { useUsers } from "@/hooks/use-users";
import { isSuperadminRole } from "@/lib/role-utils";
import { 
  Calendar, 
  User, 
  FileText, 
  Image as ImageIcon,
  X 
} from "lucide-react";
import { format } from "date-fns";
import { ViewImagesDialog } from "./view-images-dialog";

interface ViewTicketDetailsDialogProps {
  ticket: SupportTicket;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onTicketUpdated?: () => void;
}

export function ViewTicketDetailsDialog({
  ticket,
  open,
  onOpenChange,
  onTicketUpdated,
}: ViewTicketDetailsDialogProps) {
  const [status, setStatus] = useState<string>(ticket.status);
  const [priority, setPriority] = useState<string>(ticket.priority);
  const [assignedTo, setAssignedTo] = useState<string>(
    ticket.assignedTo || "unassigned"
  );
  const [isUpdating, setIsUpdating] = useState(false);
  const [viewImagesOpen, setViewImagesOpen] = useState(false);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [loadingAttachments, setLoadingAttachments] = useState(false);

  const { users, loading: usersLoading } = useUsers({
    page: 1,
    limit: 100,
    role: "superadmin",
  });

  // Filter to ensure only superadmins are shown
  const superadmins = useMemo(() => {
    return users?.filter((user) => {
      if (!user.roles || !Array.isArray(user.roles)) {
        return user.roleName === "superadmin";
      }
      const roleNames = user.roles.map((role) => 
        typeof role === "string" ? role : role.name
      );
      return isSuperadminRole(roleNames);
    }) || [];
  }, [users]);

  // Create a map of user IDs to names
  const usersMap = useMemo(() => {
    const map = new Map<string, string>();
    superadmins.forEach((user) => {
      const userId = user.userId || user.id;
      const userName = user.name || user.fullName || user.email;
      if (userId && userName) {
        map.set(userId, userName);
      }
    });
    return map;
  }, [superadmins]);

  // Reset state when dialog opens or ticket changes
  useEffect(() => {
    if (open) {
      setStatus(ticket.status);
      setPriority(ticket.priority);
      setAssignedTo(ticket.assignedTo || "unassigned");
      
      // Load attachments
      if (ticket.attachmentsCount && ticket.attachmentsCount > 0) {
        loadAttachments();
      }
    }
  }, [open, ticket]);

  const loadAttachments = async () => {
    setLoadingAttachments(true);
    try {
      const response = await supportApi.getAttachments(ticket.supportTicketId);
      setAttachments(response.attachments || []);
    } catch (error) {
      console.error("Error loading attachments:", error);
    } finally {
      setLoadingAttachments(false);
    }
  };

  const handleSave = async () => {
    const hasChanges = 
      status !== ticket.status ||
      priority !== ticket.priority ||
      assignedTo !== (ticket.assignedTo || "unassigned");

    if (!hasChanges) {
      onOpenChange(false);
      return;
    }

    setIsUpdating(true);
    try {
      const assignedToValue = assignedTo === "unassigned" ? undefined : assignedTo;
      await supportApi.updateTicket(ticket.supportTicketId, {
        status,
        priority,
        assignedTo: assignedToValue,
      });
      toast.success("Ticket updated successfully");
      onTicketUpdated?.();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Error updating ticket:", error);
      toast.error(error.response?.data?.message || "Failed to update ticket");
    } finally {
      setIsUpdating(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-yellow-100 text-yellow-800";
      case "resolved":
        return "bg-green-100 text-green-800";
      case "closed":
        return "bg-gray-100 text-gray-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800";
      case "high":
        return "bg-orange-100 text-orange-800";
      case "normal":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-blue-100 text-blue-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const formatStatus = (status: string) => {
    return status.replace("_", " ").split(" ").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
  };

  const formatPriority = (priority: string) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  const imageAttachments = attachments.filter((attachment) => {
    return attachment.mimeType?.startsWith("image/") || 
           /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(attachment.originalName);
  });

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent 
          className="sm:max-w-2xl max-w-[90vw] max-h-[90vh] flex flex-col p-0 overflow-hidden"
          showCloseButton={false}
        >
          <DialogHeader className="px-4 pt-4 pb-3 border-b flex-shrink-0">
            <div className="flex items-center justify-between">
              <DialogTitle className="text-lg">Ticket Details</DialogTitle>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogHeader>

          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
            {/* Ticket ID and Subject */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="text-xs text-[#989898] mb-0.5">Subject</div>
                <div className="text-sm font-semibold text-[#333]">
                  {ticket.subject}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#989898] mb-0.5">Ticket ID</div>
                <div className="text-xs font-medium text-[#333]">
                  #{ticket.supportTicketId.slice(0, 8)}
                </div>
              </div>
            </div>

            {/* Editable Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#333]">
                  Status
                </label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="w-full h-9 border-[#E4E4E4] text-sm text-[#333]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="closed">Closed</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#333]">
                  Priority
                </label>
                <Select value={priority} onValueChange={setPriority}>
                  <SelectTrigger className="w-full h-9 border-[#E4E4E4] text-sm text-[#333]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="normal">Normal</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-[#333]">
                  Assign To
                </label>
                <Select
                  key={`${ticket.supportTicketId}-${open}-${assignedTo}`}
                  value={assignedTo}
                  onValueChange={setAssignedTo}
                  disabled={usersLoading}
                >
                  <SelectTrigger className="w-full h-9 border-[#E4E4E4] text-sm text-[#333]">
                    <SelectValue placeholder={usersLoading ? "Loading..." : "Select superadmin"} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="unassigned">Unassigned</SelectItem>
                    {superadmins.map((user) => {
                      const userId = user.userId || user.id;
                      return (
                        <SelectItem key={userId} value={userId}>
                          {user.name || user.fullName || user.email}
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Read-only Information */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[#989898] mb-0.5">Created</div>
                <div className="text-[#333]">
                  {format(new Date(ticket.createdAt), "MMM d, yyyy")}
                </div>
                <div className="text-[#666] text-[10px]">
                  {format(new Date(ticket.createdAt), "h:mm a")}
                </div>
              </div>

              {ticket.updatedAt && (
                <div>
                  <div className="text-[#989898] mb-0.5">Last Updated</div>
                  <div className="text-[#333]">
                    {format(new Date(ticket.updatedAt), "MMM d, yyyy")}
                  </div>
                  <div className="text-[#666] text-[10px]">
                    {format(new Date(ticket.updatedAt), "h:mm a")}
                  </div>
                </div>
              )}
            </div>

            {/* Description */}
            <div>
              <div className="text-xs font-medium text-[#333] mb-1.5">Description</div>
              <div className="text-xs text-[#333] whitespace-pre-wrap bg-gray-50 p-3 rounded-lg border border-[#E4E4E4] max-h-48 overflow-y-auto">
                {ticket.description}
              </div>
            </div>

            {/* Attachments */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <div className="text-xs font-medium text-[#333]">
                  Attachments ({attachments.length || ticket.attachmentsCount || 0})
                </div>
                {imageAttachments.length > 0 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setViewImagesOpen(true)}
                    className="h-7 text-xs px-2"
                  >
                    <ImageIcon className="mr-1.5 h-3 w-3" />
                    View Images ({imageAttachments.length})
                  </Button>
                )}
              </div>
              {loadingAttachments ? (
                <div className="text-xs text-[#666]">Loading attachments...</div>
              ) : attachments.length > 0 ? (
                <div className="space-y-1.5 max-h-32 overflow-y-auto">
                  {attachments.map((attachment) => (
                    <div
                      key={attachment.attachmentId}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded border border-[#E4E4E4]"
                    >
                      <div className="flex items-center gap-1.5">
                        <FileText className="h-3 w-3 text-[#666]" />
                        <span className="text-xs text-[#333] truncate">
                          {attachment.originalName}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-[#666]">
                  No attachments
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="px-4 py-3 border-t flex justify-end gap-2 flex-shrink-0">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isUpdating}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={
                isUpdating ||
                (status === ticket.status &&
                 priority === ticket.priority &&
                 assignedTo === (ticket.assignedTo || "unassigned"))
              }
            >
              {isUpdating ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {viewImagesOpen && (
        <ViewImagesDialog
          ticketId={ticket.supportTicketId}
          open={viewImagesOpen}
          onOpenChange={setViewImagesOpen}
        />
      )}
    </>
  );
}

