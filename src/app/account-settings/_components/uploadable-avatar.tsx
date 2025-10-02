"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useDeleteProfileImage,
  useUploadProfileImage,
} from "@/hooks/use-profile";
import { Camera, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

interface UploadableAvatarProps {
  imageUrl?: string | null;
  firstName?: string;
  lastName?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "size-10",
  md: "size-14",
  lg: "size-24",
};

const baseUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

export function UploadableAvatar({
  imageUrl,
  firstName,
  lastName,
  size = "md",
}: UploadableAvatarProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = useUploadProfileImage();
  const deleteMutation = useDeleteProfileImage();

  const validateFile = (file: File): string | null => {
    // Check file type
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      return "Please select a JPEG, PNG, or GIF image.";
    }

    // Check file size (1MB = 1024 * 1024 bytes)
    const maxSize = 1024 * 1024;
    if (file.size > maxSize) {
      return "File size must be less than 1MB.";
    }

    return null;
  };

  const handleFileUpload = async (file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      toast.error(validationError);
      return;
    }

    try {
      await uploadMutation.mutateAsync(file);
      toast.success("Profile picture updated successfully!");
      setShowDialog(false);
    } catch (error) {
      console.error("Upload failed:", error);
      toast.error("Failed to upload profile picture. Please try again.");
    }
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);

    const file = event.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    setDragOver(false);
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync();
      toast.success("Profile picture removed successfully!");
      setShowDialog(false);
    } catch (error) {
      console.error("Delete failed:", error);
      toast.error("Failed to remove profile picture. Please try again.");
    }
  };

  const isLoading = uploadMutation.isPending || deleteMutation.isPending;

  // Helper function to get the full image URL
  const getImageUrl = (imageUrl?: string | null) => {
    if (!imageUrl) return null;

    // If imageUrl is already a full URL (starts with http/https), return as is
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) {
      return imageUrl;
    }

    // For API paths like "/api/uploads/user/...", append to base URL
    if (imageUrl.startsWith("/api/")) {
      const cleanBaseUrl = baseUrl.replace(/\/$/, "");
      return `${cleanBaseUrl}${imageUrl}`;
    }

    // For relative paths like "uploads/user/...", construct the full API URL
    const cleanBaseUrl = baseUrl.replace(/\/$/, "");
    const cleanImageUrl = imageUrl.replace(/^\//, "");
    return `${cleanBaseUrl}/api/${cleanImageUrl}`;
  };

  const fullImageUrl = getImageUrl(imageUrl);
  console.log("Image URL processing:", {
    original: imageUrl,
    baseUrl,
    fullImageUrl,
    constructedUrl: baseUrl ? `${baseUrl.replace(/\/$/, "")}${imageUrl}` : imageUrl,
    uploadMutation: {
      isPending: uploadMutation.isPending,
      isSuccess: uploadMutation.isSuccess,
      data: uploadMutation.data,
    },
  });

  return (
    <>
      <div
        className={`relative ${sizeClasses[size]} cursor-pointer`}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onClick={() => setShowDialog(true)}
      >
        <Avatar className={sizeClasses[size]}>
          <AvatarImage src={fullImageUrl || undefined} className="object-cover" />
          <AvatarFallback>
            {firstName?.[0]?.toUpperCase() || ""}
            {lastName?.[0]?.toUpperCase() || ""}
          </AvatarFallback>
        </Avatar>

        {/* Upload overlay */}
        {(isHovered || isLoading) && (
          <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center transition-opacity">
            {isLoading ? (
              <Loader2 className="size-4 text-white animate-spin" />
            ) : (
              <Camera className="size-4 text-white" />
            )}
          </div>
        )}
      </div>

      {/* Upload Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Update Profile Picture</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            {/* Current Avatar Preview */}
            <div className="flex justify-center">
              <Avatar className="size-24">
                <AvatarImage
                  src={fullImageUrl || undefined}
                  className="object-cover"
                />
                <AvatarFallback className="text-lg">
                  {firstName?.[0]?.toUpperCase() || ""}
                  {lastName?.[0]?.toUpperCase() || ""}
                </AvatarFallback>
              </Avatar>
            </div>

            {/* Upload Area */}
            <div
              className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                dragOver
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25 hover:border-primary/50"
              }`}
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
            >
              <Upload className="size-8 text-muted-foreground mx-auto mb-2" />
              <p className="text-sm font-medium mb-1">Drop your image here</p>
              <p className="text-xs text-muted-foreground mb-3">
                or click to browse files
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <Loader2 className="size-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="size-4 mr-2" />
                    Choose File
                  </>
                )}
              </Button>
              <p className="text-xs text-muted-foreground mt-2">
                JPEG, PNG, or GIF • Max 1MB
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-between pt-2">
              {fullImageUrl ? (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleDelete}
                  disabled={isLoading}
                  className="text-destructive hover:text-destructive"
                >
                  {deleteMutation.isPending ? (
                    <>
                      <Loader2 className="size-4 mr-2 animate-spin" />
                      Removing...
                    </>
                  ) : (
                    <>
                      <Trash2 className="size-4 mr-2" />
                      Remove Photo
                    </>
                  )}
                </Button>
              ) : (
                <div />
              )}

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowDialog(false)}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/gif"
        onChange={handleFileSelect}
        className="hidden"
      />
    </>
  );
}
