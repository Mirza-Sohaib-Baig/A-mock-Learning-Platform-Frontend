import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { type EventCard, deleteEvent } from "@/services/events-api";
import { MoreVertical, Eye, Edit, Trash2, AlertTriangle } from "lucide-react";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { usePermission } from "@/hooks/use-permission";

interface EventRowActionsProps {
  event: EventCard;
  basePath?: string;
}

export function EventRowActions({ event, basePath = "/admin/events" }: EventRowActionsProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canView, canEdit, canDelete } = usePermission("Events", "Event");

  const deleteEventMutation = useMutation({
    mutationFn: (id: string) => deleteEvent(id),
    onSuccess: () => {
      toast.success("Event deleted successfully");
      // Invalidate events list query to refresh the list
      queryClient.invalidateQueries({ queryKey: ["events"] });
      setDeleteDialogOpen(false);
      setDropdownOpen(false);
    },
    onError: (error: unknown) => {
      let errorMessage = "Failed to delete event";
      if (error && typeof error === "object") {
        if ("response" in error && error.response && typeof error.response === "object" && "data" in error.response) {
          const data = error.response.data as { message?: string | string[] };
          if (data.message) {
            errorMessage = Array.isArray(data.message) ? data.message.join(", ") : data.message;
          }
        } else if ("message" in error && typeof error.message === "string") {
          errorMessage = error.message;
        }
      }
      toast.error(errorMessage);
      setDeleteDialogOpen(false);
    },
  });

  const handleView = () => {
    router.push(`${basePath}/${event.webinarId}`);
    setDropdownOpen(false);
  };

  const handleEdit = () => {
    router.push(`${basePath}/${event.webinarId}/edit`);
    setDropdownOpen(false);
  };

  const handleDelete = () => {
    setDeleteDialogOpen(true);
    setDropdownOpen(false);
  };

  const handleDeleteConfirm = () => {
    if (event.webinarId) {
      deleteEventMutation.mutate(event.webinarId);
    }
  };

  // Only show dropdown if user has at least one permission
  if (!canView && !canEdit && !canDelete) {
    return null;
  }

  return (
    <>
      <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="h-8 w-8 p-0">
            <span className="sr-only">Open menu</span>
            <MoreVertical className="h-4 w-4 text-[#989898]" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {canView && (
          <DropdownMenuItem onClick={handleView} className="cursor-pointer">
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </DropdownMenuItem>
          )}
          {canEdit && (
          <DropdownMenuItem onClick={handleEdit} className="cursor-pointer">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </DropdownMenuItem>
          )}
          {canDelete && (
          <DropdownMenuItem
            onClick={handleDelete}
            className="cursor-pointer text-red-600"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Delete Confirmation Dialog */}
      {canDelete && (
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent className="sm:max-w-[425px]">
          <AlertDialogHeader>
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                  <AlertTriangle className="w-5 h-5 text-red-600" />
                </div>
              </div>
              <div>
                <AlertDialogTitle className="text-lg font-semibold text-foreground">
                  Delete Event
                </AlertDialogTitle>
                <AlertDialogDescription className="text-muted-foreground">
                  Are you sure you want to delete{" "}
                  <span className="font-medium text-foreground">
                    {event.title}
                  </span>
                  ? This action cannot be undone and will permanently remove the
                  event and all associated registrations from the system.
                </AlertDialogDescription>
              </div>
            </div>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-3">
            <AlertDialogCancel
              className="border-border text-foreground hover:bg-muted"
              disabled={deleteEventMutation.isPending}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDeleteConfirm}
              className="bg-red-600 hover:bg-red-700 text-white"
              disabled={deleteEventMutation.isPending}
            >
              {deleteEventMutation.isPending ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                "Delete Event"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      )}
    </>
  );
}

