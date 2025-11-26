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
import { MoreHorizontal, Trash2, Download, Eye } from "lucide-react";
import { useDeleteResource, useIncrementDownload } from "@/hooks/use-resources";
import { toast } from "sonner";
import { Resource } from "@/services/resources-api";
import { DeleteResourceDialog } from "./delete-resource-dialog";

interface ResourceActionsProps {
  resource: Resource;
}

export function ResourceActions({ resource }: ResourceActionsProps) {
  const router = useRouter();
  const [showDeleteDialog, setShowDeleteDialog] = React.useState(false);
  const [isDownloading, setIsDownloading] = React.useState(false);
  
  const deleteResource = useDeleteResource();
  const incrementDownload = useIncrementDownload();

  const handleView = () => {
    router.push(`/admin/resources/detail/${resource.resourceId}`);
  };

  const handleDelete = () => {
    deleteResource.mutate(resource.resourceId, {
      onSuccess: () => {
        setShowDeleteDialog(false);
      },
    });
  };

  // Enhanced download function that forces direct download to downloads folder
  const handleDirectDownload = async () => {
    if (!resource.directUrl) {
      toast.error("Download URL not available for this resource");
      return;
    }

    setIsDownloading(true);
    
    try {
      // Fetch the file as blob to ensure we can control the download
      const response = await fetch(resource.directUrl, {
        method: 'GET',
        mode: 'cors',
        credentials: 'omit', // Don't send credentials to avoid CORS issues
      });
      
      if (!response.ok) {
        throw new Error(`Failed to fetch file: ${response.status}`);
      }
      
      // Get the blob data with correct MIME type
      const blob = await response.blob();
      
      // Create blob URL
      const blobUrl = URL.createObjectURL(blob);
      
      // Get file extension from URL or default based on format
      const getFileExtension = () => {
        if (resource.directUrl) {
          const urlExtension = resource.directUrl.split('.').pop()?.toLowerCase();
          if (urlExtension) return urlExtension;
        }
        
        // Fallback based on format
        switch (resource.format) {
          case 'pdf': return 'pdf';
          case 'audio': return 'mp3';
          case 'video': return 'mp4';
          case 'image': return 'png';
          case 'document': return 'docx';
          default: return 'file';
        }
      };
      
      const fileExtension = getFileExtension();
      const filename = `${resource.title}.${fileExtension}`;
      
      // Create download link with specific attributes to force download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = filename;
      link.style.display = 'none';
      link.setAttribute('download', filename); // Explicitly set download attribute
      
      // Add to DOM temporarily
      document.body.appendChild(link);
      
      // Force click event
      link.dispatchEvent(new MouseEvent('click', {
        bubbles: true,
        cancelable: true,
        view: window
      }));
      
      // Clean up
      document.body.removeChild(link);
      
      // Clean up blob URL after a short delay
      setTimeout(() => {
        URL.revokeObjectURL(blobUrl);
      }, 100);
      
      // Increment download count
      incrementDownload.mutate(resource.resourceId);
      
      toast.success("File downloaded to your downloads folder!");
      
    } catch (error: any) {
      console.error('Direct download failed:', error);
      toast.error("Download failed. Please try opening the resource detail page.");
      
      // Fallback: open resource detail page
      router.push(`/admin/resources/detail/${resource.resourceId}`);
    } finally {
      setIsDownloading(false);
    }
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
          <DropdownMenuItem 
            onClick={handleDirectDownload} 
            className="cursor-pointer"
            disabled={isDownloading}
          >
            {isDownloading ? (
              <div className="flex items-center justify-center mr-2">
                <div className="w-4 h-4 relative">
                  <div className="absolute inset-0 rounded-full border-2 border-gray-300"></div>
                  <div className="absolute inset-0 rounded-full border-2 border-blue-600 border-t-transparent animate-spin"></div>
                </div>
              </div>
            ) : (
              <Download className="h-4 w-4 mr-2" />
            )}
            {isDownloading ? "Downloading..." : "Download"}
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