import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  ApiOrganization,
  organizationsApi,
} from "@/services/organizations-api";
import { Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { DeleteOrganizationDialog } from "./delete-organization-dialog";
import { EditOrganizationDialog } from "./edit-organization-dialog";

interface OrganizationActionsProps {
  organization: ApiOrganization;
  onOrganizationUpdated?: () => void;
}

export function OrganizationActions({
  organization,
  onOrganizationUpdated,
}: OrganizationActionsProps) {
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const router = useRouter();

  const handleDelete = () => {
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      console.log("Deleting organization:", organization.organizationId);
      await organizationsApi.deleteOrganization(organization.organizationId);
      console.log("Organization deleted successfully");

      toast.success("Organization deleted successfully!");
      setDeleteDialogOpen(false);
      onOrganizationUpdated?.();
    } catch (error: any) {
      console.error("Failed to delete organization:", error);
      toast.error(
        error.response?.data?.message || "Failed to delete organization"
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const handleView = () => {
    // Navigate to organization admins page
    router.push(
      `/admin/organizations/organization/${organization.organizationId}/admins`
    );
  };

  const handleEdit = () => {
    setEditDialogOpen(true);
  };

  const handleEditDialogClose = () => {
    setEditDialogOpen(false);
  };

  const handleOrganizationUpdated = () => {
    setEditDialogOpen(false);
    onOrganizationUpdated?.();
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
          <DropdownMenuItem onClick={handleDelete} className="text-red-600">
            <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <EditOrganizationDialog
        organization={organization}
        onOrganizationUpdated={onOrganizationUpdated}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />

      <DeleteOrganizationDialog
        organization={organization}
        open={deleteDialogOpen}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
      />
    </>
  );
}
