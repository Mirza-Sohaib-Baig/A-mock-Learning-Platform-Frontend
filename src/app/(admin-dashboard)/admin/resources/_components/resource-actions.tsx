"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Edit, Trash2, Download, Eye } from "lucide-react";
import { useDeleteResource, useIncrementDownload, useDownloadPackage } from "@/hooks/use-resources";
import { toast } from "sonner";
import { Resource } from "@/services/resources-api";
import { DeleteResourceDialog } from "./delete-resource-dialog";

interface ResourceActionsProps {
  resource: Resource;
  onEdit?: () => void;
}

export function ResourceActions({ resource, onEdit }: ResourceActionsProps) {
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  
  const deleteResource = useDeleteResource();
  const incrementDownload = useIncrementDownload();
  const downloadPackage = useDownloadPackage();

  const handleView = () => {
    router.push(`/admin/resources/detail/${resource.resourceId}`);
  };

  const handleEdit = () => {
    router.push(`/admin/resources/${resource.resourceId}`);
  };

  const handleDelete = () => {
    deleteResource.mutate(resource.resourceId, {
      onSuccess: () => {
        setShowDeleteDialog(false);
      },
    });
  };

  const handleDownload = () => {
    downloadPackage.mutate(resource.resourceId);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 text-[#989898] hover:bg-gray-100"
          >
            <MoreHorizontal className="h-3 w-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-32">
          <DropdownMenuItem onClick={handleView} className="cursor-pointer">
            <Eye className="h-4 w-4 mr-2" />
            View
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleEdit} className="cursor-pointer">
            <Edit className="h-4 w-4 mr-2" />
            Edit
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={handleDownload} 
            className="cursor-pointer"
            disabled={downloadPackage.isPending}
          >
            {downloadPackage.isPending ? (
              <div className="flex items-center justify-center mr-2">
                <div className="w-4 h-4 relative">
                  <div className="absolute inset-0 rounded-full border-2 border-gray-300"></div>
                  <div className="absolute inset-0 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
                </div>
              </div>
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            {downloadPackage.isPending ? "Downloading..." : "Download"}
          </DropdownMenuItem>
          <DropdownMenuItem 
            onClick={() => setShowDeleteDialog(true)} 
            className="cursor-pointer text-red-600"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Delete Confirmation Dialog */}
      <DeleteResourceDialog
        resource={resource}
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleDelete}
        isLoading={deleteResource.isPending}
      />
    </>
  );
} 