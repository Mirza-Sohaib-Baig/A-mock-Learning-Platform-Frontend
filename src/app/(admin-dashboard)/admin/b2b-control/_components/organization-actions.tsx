import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ApiOrganization } from "@/services/organizations-api";
import { Edit, Eye, MoreHorizontal, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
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
  const router = useRouter();

  const handleDelete = () => {
    // TODO: Implement delete functionality
    console.log("Delete organization:", organization.organizationId);
  };

  const handleView = () => {
    // Navigate to organization admins page
    router.push(
      `/admin/b2b-control/organization/${organization.organizationId}/admins`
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
            className="h-8 w-8 p-0 text-[#666666] hover:bg-gray-100"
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
        onOrganizationUpdated={handleOrganizationUpdated}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
      />
    </>
  );
}
