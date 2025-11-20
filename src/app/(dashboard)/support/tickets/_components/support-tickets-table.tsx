import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SupportTicket } from "@/services/support-api";
import { MoreVertical, UserPlus, Edit, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { UpdateStatusDialog } from "@/app/(dashboard)/support/tickets/_components/update-status-dialog";
import { AssignTicketDialog } from "@/app/(dashboard)/support/tickets/_components/assign-ticket-dialog";
import { ViewImagesDialog } from "@/app/(dashboard)/support/tickets/_components/view-images-dialog";
import { useState, useEffect, useMemo } from "react";
import { useUsers } from "@/hooks/use-users";
import { isSuperadminRole } from "@/lib/role-utils";

interface SupportTicketsTableProps {
  tickets: SupportTicket[];
  onTicketUpdated?: () => void;
}

export function SupportTicketsTable({ tickets, onTicketUpdated }: SupportTicketsTableProps) {
  const [updateStatusDialogOpen, setUpdateStatusDialogOpen] = useState(false);
  const [assignTicketDialogOpen, setAssignTicketDialogOpen] = useState(false);
  const [viewImagesDialogOpen, setViewImagesDialogOpen] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  
  // Fetch superadmins to display names
  const { users } = useUsers({
    page: 1,
    limit: 100,
    role: "superadmin",
  });

  // Create a map of user IDs to names for quick lookup
  const usersMap = useMemo(() => {
    const map = new Map<string, string>();
    if (users) {
      users.forEach((user) => {
        const userId = user.userId || user.id;
        const userName = user.name || user.fullName || user.email;
        if (userId && userName) {
          map.set(userId, userName);
        }
      });
    }
    return map;
  }, [users]);

  // Helper to get user name from ID
  const getUserName = (userId: string | null): string => {
    if (!userId) return "—";
    return usersMap.get(userId) || userId;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  };

  const handleUpdateStatus = (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setUpdateStatusDialogOpen(true);
  };

  const handleAssignTicket = (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setAssignTicketDialogOpen(true);
  };

  const handleViewImages = (ticket: SupportTicket) => {
    setSelectedTicket(ticket);
    setViewImagesDialogOpen(true);
  };

  const handleStatusUpdated = () => {
    setUpdateStatusDialogOpen(false);
    setSelectedTicket(null);
    onTicketUpdated?.();
  };

  const handleTicketAssigned = () => {
    setAssignTicketDialogOpen(false);
    setSelectedTicket(null);
    onTicketUpdated?.();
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

  const formatPriority = (priority: string) => {
    return priority.charAt(0).toUpperCase() + priority.slice(1);
  };

  const formatStatus = (status: string) => {
    return status.replace("_", " ").split(" ").map(word => 
      word.charAt(0).toUpperCase() + word.slice(1)
    ).join(" ");
  };

  return (
    <div className="border border-[#E4E4E4] rounded-[10px] bg-white">
      <Table>
        <TableHeader>
          <TableRow className="border-b border-[#E4E4E4]">
            <TableHead className="text-[#989898] text-xs font-medium">
              Ticket ID
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Title
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Priority
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Assigned to
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Created Date
            </TableHead>
            <TableHead className="text-[#989898] text-xs font-medium">
              Status
            </TableHead>
            <TableHead className="w-12"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {tickets.map((ticket) => (
            <TableRow
              key={ticket.supportTicketId}
              className="border-b border-[#E4E4E4] last:border-b-0"
            >
              <TableCell className="text-[#333] text-xs font-medium">
                #{ticket.supportTicketId.slice(0, 5)}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {ticket.subject}
              </TableCell>
              <TableCell>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${getPriorityColor(
                    ticket.priority
                  )}`}
                >
                  {formatPriority(ticket.priority)}
                </span>
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {getUserName(ticket.assignedTo)}
              </TableCell>
              <TableCell className="text-[#333] text-xs font-medium">
                {formatDate(ticket.createdAt)}
              </TableCell>
              <TableCell>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(
                    ticket.status
                  )}`}
                >
                  {formatStatus(ticket.status)}
                </span>
              </TableCell>
              <TableCell>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="h-8 w-8 p-0"
                    >
                      <MoreVertical className="h-4 w-4 text-[#989898]" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={() => handleViewImages(ticket)}>
                      <ImageIcon className="mr-2 h-4 w-4" />
                      View Images
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleUpdateStatus(ticket)}>
                      <Edit className="mr-2 h-4 w-4" />
                      Update Status
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleAssignTicket(ticket)}>
                      <UserPlus className="mr-2 h-4 w-4" />
                      Assign Ticket
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      {selectedTicket && (
        <>
          <ViewImagesDialog
            ticketId={selectedTicket.supportTicketId}
            open={viewImagesDialogOpen}
            onOpenChange={setViewImagesDialogOpen}
          />
          <UpdateStatusDialog
            ticket={selectedTicket}
            open={updateStatusDialogOpen}
            onOpenChange={setUpdateStatusDialogOpen}
            onStatusUpdated={handleStatusUpdated}
          />
          <AssignTicketDialog
            ticket={selectedTicket}
            open={assignTicketDialogOpen}
            onOpenChange={setAssignTicketDialogOpen}
            onTicketAssigned={handleTicketAssigned}
          />
        </>
      )}
    </div>
  );
}

