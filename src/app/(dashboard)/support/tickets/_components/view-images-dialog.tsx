"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Attachment, supportApi } from "@/services/support-api";
import { ChevronLeft, ChevronRight, X, Download } from "lucide-react";
import { toast } from "sonner";

interface ViewImagesDialogProps {
  ticketId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ViewImagesDialog({
  ticketId,
  open,
  onOpenChange,
}: ViewImagesDialogProps) {
  const [images, setImages] = useState<Attachment[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  // Helper to get full image URL
  const getImageUrl = (attachment: Attachment): string => {
    // If filePath is already a full URL, return as is
    if (attachment.filePath?.startsWith("http://") || attachment.filePath?.startsWith("https://")) {
      return attachment.filePath;
    }
    
    // Get base URL from environment (same as httpClient)
    const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
    const baseUrl = apiBaseUrl.replace(/\/api$/, "");
    
    // Try using the attachmentId endpoint first (recommended approach)
    if (attachment.attachmentId) {
      const url = `${baseUrl}/api/attachments/${attachment.attachmentId}`;
      console.log("Using attachmentId URL:", url);
      return url;
    }
    
    // Fallback to filePath if attachmentId is not available
    if (attachment.filePath) {
      // If starts with /, it's a relative path from the server root
      if (attachment.filePath.startsWith("/")) {
        const url = `${baseUrl}${attachment.filePath}`;
        console.log("Using filePath URL (with /):", url);
        return url;
      }
      
      // Otherwise, assume it's relative to the server root
      const url = `${baseUrl}/${attachment.filePath}`;
      console.log("Using filePath URL (without /):", url);
      return url;
    }
    
    console.warn("No valid URL could be constructed for attachment:", attachment);
    return "";
  };

  useEffect(() => {
    if (open && ticketId) {
      fetchImages();
    } else {
      // Reset when dialog closes
      setImages([]);
      setCurrentIndex(0);
    }
  }, [open, ticketId]);

  const fetchImages = async () => {
    setLoading(true);
    try {
      // Fetch attachments using the dedicated endpoint
      const attachmentsResponse = await supportApi.getAttachments(ticketId);
      console.log("Attachments response:", attachmentsResponse);
      
      const attachmentsList = attachmentsResponse?.attachments || [];
      console.log("Attachments list:", attachmentsList);
      
      // Filter to only show images
      const imageAttachments = attachmentsList.filter((attachment) => {
        const isImage = attachment.mimeType?.startsWith("image/") || 
                       /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(attachment.originalName);
        console.log("Checking attachment:", {
          originalName: attachment.originalName,
          mimeType: attachment.mimeType,
          isImage,
          hasFilePath: !!attachment.filePath
        });
        return isImage && attachment.filePath;
      });
      
      console.log("Found images:", imageAttachments);
      console.log("Image details:", imageAttachments.map(img => ({
        attachmentId: img.attachmentId,
        filePath: img.filePath,
        originalName: img.originalName,
        mimeType: img.mimeType,
        constructedUrl: getImageUrl(img)
      })));
      
      if (imageAttachments.length === 0) {
        console.warn("No images found in attachments list");
      }
      
      setImages(imageAttachments);
      setCurrentIndex(0);
    } catch (error: any) {
      console.error("Error fetching images:", error);
      console.error("Error details:", {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      if (error.response?.status === 403) {
        toast.error("You do not have permission to view attachments for this ticket");
      } else if (error.response?.status === 404) {
        toast.error("Ticket not found");
      } else {
        toast.error("Failed to load images");
      }
      setImages([]);
    } finally {
      setLoading(false);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  const handleNext = () => {
    if (currentIndex < images.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handleDownload = async () => {
    if (!currentImage) return;
    
    const imageUrl = getImageUrl(currentImage);
    if (!imageUrl) {
      toast.error("Unable to download image");
      return;
    }

    try {
      // Fetch the image as a blob
      const response = await fetch(imageUrl, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('access_token')}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch image');
      }

      const blob = await response.blob();
      
      // Create a temporary URL for the blob
      const blobUrl = window.URL.createObjectURL(blob);
      
      // Create a temporary anchor element and trigger download
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = currentImage.originalName || 'image';
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
      
      toast.success("Image downloaded successfully");
    } catch (error) {
      console.error("Error downloading image:", error);
      toast.error("Failed to download image");
    }
  };

  const currentImage = images[currentIndex];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent 
        className="sm:max-w-4xl max-w-[90vw] max-h-[90vh] flex flex-col p-0 overflow-hidden"
        showCloseButton={false}
      >
        <DialogHeader className="px-6 pt-6 pb-4 border-b flex-shrink-0">
          <div className="flex items-center justify-between">
            <DialogTitle>
              Images {images.length > 0 && `(${currentIndex + 1} of ${images.length})`}
            </DialogTitle>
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

        <div className="flex-1 flex items-center justify-center p-6 bg-gray-50 relative overflow-auto min-h-[300px]" style={{ maxHeight: "calc(90vh - 180px)" }}>
          {loading ? (
            <div className="text-gray-500">Loading images...</div>
          ) : images.length === 0 ? (
            <div className="text-center text-gray-500">
              <p className="mb-2">No images found</p>
              <p className="text-sm">This ticket has no image attachments.</p>
            </div>
          ) : (
            <>
              {/* Previous Button */}
              {images.length > 1 && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12 rounded-full bg-white/95 hover:bg-white shadow-lg border-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronLeft className="h-6 w-6" />
                </Button>
              )}

              {/* Image Display */}
              <div className="w-full flex items-center justify-center">
                {currentImage && (
                  <div className="relative flex items-center justify-center">
                    <img
                      src={getImageUrl(currentImage)}
                      alt={currentImage.originalName}
                      className="max-w-full max-h-full w-auto h-auto object-contain rounded-lg shadow-lg"
                      style={{ 
                        maxHeight: "calc(90vh - 250px)",
                        maxWidth: "min(calc(90vw - 120px), 1200px)"
                      }}
                      onError={(e) => {
                        const imageUrl = getImageUrl(currentImage);
                        console.error("Failed to load image:", {
                          attachmentId: currentImage.attachmentId,
                          originalFilePath: currentImage.filePath,
                          constructedUrl: imageUrl,
                          originalName: currentImage.originalName,
                          mimeType: currentImage.mimeType
                        });
                        toast.error(`Failed to load image: ${currentImage.originalName}`);
                        // Show error message
                        const parent = e.currentTarget.parentElement;
                        if (parent && !parent.querySelector(".error-message")) {
                          const errorDiv = document.createElement("div");
                          errorDiv.className = "error-message text-red-500 text-sm p-4 text-center";
                          errorDiv.textContent = `Failed to load: ${currentImage.originalName}`;
                          parent.appendChild(errorDiv);
                        }
                        e.currentTarget.style.display = "none";
                      }}
                      onLoad={(e) => {
                        const img = e.currentTarget;
                        const imageUrl = getImageUrl(currentImage);
                        console.log("Image loaded successfully:", {
                          attachmentId: currentImage.attachmentId,
                          originalFilePath: currentImage.filePath,
                          constructedUrl: imageUrl,
                          naturalWidth: img.naturalWidth,
                          naturalHeight: img.naturalHeight,
                          displayedWidth: img.width,
                          displayedHeight: img.height
                        });
                      }}
                    />
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black/80 text-white px-4 py-2 rounded-md text-sm max-w-[80%] truncate pointer-events-none">
                      {currentImage.originalName}
                    </div>
                  </div>
                )}
              </div>

              {/* Next Button */}
              {images.length > 1 && (
                <Button
                  variant="outline"
                  size="icon"
                  onClick={handleNext}
                  disabled={currentIndex === images.length - 1}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-10 h-12 w-12 rounded-full bg-white/95 hover:bg-white shadow-lg border-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <ChevronRight className="h-6 w-6" />
                </Button>
              )}
            </>
          )}
        </div>

        {/* Footer with download button */}
        {currentImage && (
          <div className="px-6 py-4 border-t flex justify-end flex-shrink-0">
            <Button
              variant="outline"
              onClick={handleDownload}
            >
              <Download className="h-4 w-4 mr-2" />
              Download Image
            </Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

