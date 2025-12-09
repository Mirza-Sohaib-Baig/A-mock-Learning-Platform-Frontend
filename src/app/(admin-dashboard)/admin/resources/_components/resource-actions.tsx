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
      // For video resources, check if it's a Mux video (JSON metadata file)
      if (resource.format.toLowerCase() === 'video' && resource.directUrl.toLowerCase().endsWith('.json')) {
        await handleVideoDownload();
        return;
      }

      // For non-video or direct video files, use standard download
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

  // Download video from Mux using muxUri from JSON metadata
  const handleVideoDownload = async () => {
    try {
      const { httpClient } = await import('@/config/http-client');
      
      // Helper function to extract file path from DigitalOcean URL
      const extractFilePathFromUrl = (url: string, resourceId: string): string | null => {
        try {
          const urlObj = new URL(url);
          let path = urlObj.pathname.startsWith('/') ? urlObj.pathname.slice(1) : urlObj.pathname;
          try {
            path = decodeURIComponent(path);
          } catch (e) {
            console.warn('Could not decode path, using original:', path);
          }
          return path || null;
        } catch (error) {
          console.error('Error extracting file path from URL:', error);
          return null;
        }
      };

      // Check if videoMetadata is already in resource (from API response)
      const videoMetadataFromResource = (resource as any).videoMetadata;
      if (videoMetadataFromResource && videoMetadataFromResource.muxUri) {
        await downloadMuxVideo(videoMetadataFromResource);
        return;
      }

      // Ensure directUrl exists before proceeding
      if (!resource.directUrl) {
        throw new Error('Video URL not available');
      }

      // Store directUrl in const for type safety
      const directUrl = resource.directUrl;

      // Fetch JSON metadata file
      const filePath = extractFilePathFromUrl(directUrl, resource.resourceId);
      let videoMetadata: any;

      if (!filePath) {
        // Fallback: Use query parameter approach
        const encodedUrl = encodeURIComponent(directUrl);
        const response = await httpClient.get(`/learner/resources/${resource.resourceId}/files/anything`, {
          params: { url: encodedUrl }
        });
        const data = response.data.data || response.data;
        let parsedData = data.content;
        if (typeof parsedData === 'string') {
          parsedData = JSON.parse(parsedData);
        }
        videoMetadata = parsedData;
      } else {
        // Use file path approach
        const response = await httpClient.get(`/learner/resources/${resource.resourceId}/files/${encodeURIComponent(filePath)}`);
        const data = response.data.data || response.data;
        let parsedData = data.content;
        if (typeof parsedData === 'string') {
          parsedData = JSON.parse(parsedData);
        }
        videoMetadata = parsedData;
      }

      await downloadMuxVideo(videoMetadata);
    } catch (error: any) {
      console.error('Error downloading video:', error);
      toast.error(error.message || 'Failed to download video. Please try opening the resource detail page.');
      router.push(`/admin/resources/detail/${resource.resourceId}`);
    }
  };

  // Helper function to download Mux video
  const downloadMuxVideo = async (videoMetadata: any) => {
    const muxUrl = videoMetadata.muxUri;
    
    if (!muxUrl) {
      toast.error('Video URL not found in metadata');
      return;
    }

    // Mux provides HLS streams (.m3u8) which are adaptive streaming playlists
    if (muxUrl.includes('.m3u8') || muxUrl.includes('stream.mux.com')) {
      // Download the HLS playlist file
      try {
        const response = await fetch(muxUrl, {
          method: 'GET',
          mode: 'cors',
          credentials: 'omit',
        });
        
        if (!response.ok) {
          throw new Error(`Failed to fetch playlist: ${response.status}`);
        }
        
        const playlistText = await response.text();
        const blob = new Blob([playlistText], { type: 'application/vnd.apple.mpegurl' });
        const blobUrl = URL.createObjectURL(blob);
        
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = `${resource.title}.m3u8`;
        link.style.display = 'none';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        setTimeout(() => {
          URL.revokeObjectURL(blobUrl);
        }, 100);
        
        // Increment download count
        incrementDownload.mutate(resource.resourceId);
        
        toast.success(
          'HLS playlist downloaded. Use a tool like yt-dlp, VLC, or ffmpeg to convert to MP4.',
          { duration: 8000 }
        );
      } catch (error: any) {
        console.error('Error downloading HLS playlist:', error);
        
        // Fallback: Copy URL to clipboard
        try {
          await navigator.clipboard.writeText(muxUrl);
          toast.info(
            'Video URL copied to clipboard. Use yt-dlp or VLC to download: ' + muxUrl.substring(0, 50) + '...',
            { duration: 8000 }
          );
          
          incrementDownload.mutate(resource.resourceId);
        } catch (clipboardError) {
          toast.error('Failed to download video. Please contact support.');
        }
      }
      
      return;
    }
    
    // For non-Mux URLs (direct video files), try direct download
    const fileExtension = muxUrl.split('.').pop()?.split('?')[0] || 'mp4';
    const filename = `${resource.title}.${fileExtension}`;
    
    const response = await fetch(muxUrl, {
      method: 'GET',
      mode: 'cors',
      credentials: 'omit',
    });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch file: ${response.status}`);
    }
    
    const blob = await response.blob();
    const blobUrl = URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = blobUrl;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 100);
    
    incrementDownload.mutate(resource.resourceId);
    toast.success('Video download started');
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