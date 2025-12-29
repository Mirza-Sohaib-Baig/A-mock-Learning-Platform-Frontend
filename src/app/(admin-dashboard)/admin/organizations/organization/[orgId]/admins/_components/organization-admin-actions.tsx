import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ApiOrganizationAdmin,
  organizationAdminsApi,
} from "@/services/organization-admins-api";
import { Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DeleteOrganizationAdminDialog } from "./delete-organization-admin-dialog";
import { EditOrganizationAdminDialog } from "./edit-organization-admin-dialog";

interface OrganizationAdminActionsProps {
  admin: ApiOrganizationAdmin;
  onAdminUpdated?: () => void;
}

export function OrganizationAdminActions({
  admin,
  onAdminUpdated,
}: OrganizationAdminActionsProps) {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      console.log(
        "Deleting organization admin:",
        admin.userId,
        admin.organizationId
      );
      await organizationAdminsApi.removeOrganizationAdmin(
        admin.userId,
        admin.organizationId
      );
      console.log("Organization admin deleted successfully");

      toast.success("Organization admin deleted successfully!");
      setDeleteDialogOpen(false);
      onAdminUpdated?.();
    } catch (error: any) {
      console.error("Failed to delete organization admin:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete organization admin"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleView = () => {
    // TODO: Implement view functionality
    console.log("View organization admin:", admin.userId);
  };

  const handleEdit = () => {
    setEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
  };

  const handleAdminUpdated = () => {
    setEditDialogOpen(false);
    onAdminUpdated?.();
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            className="h-8 w-8 p-0 text-[#666666] dark:text-muted-foreground hover:bg-gray-100 dark:hover:bg-muted"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={handleView}>
            <Eye className="mr-2 h-4 w-4" />
            View Details
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEdit}>
            <Edit className="mr-2 h-4 w-4" />
            Edit
          </DropdownMenuItem>
        <DropdownMenuItem
          onClick={handleDelete}
          className="text-red-600"
        >
          <Trash2 className="mr-2 h-4 w-4" />
          Delete
        </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditOrganizationAdminDialog
        admin={admin}
        onAdminUpdated={onAdminUpdated}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />

      <DeleteOrganizationAdminDialog
        admin={admin}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
      />
    </>
  );
}
