"use client";

import { Button } from "@/components/ui/button";
import { useBannerImage, useUploadBannerImage } from "@/hooks/use-profile";
import { Pencil, Upload } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { usePermission } from "@/hooks/use-permission";

interface BannerImageProps {
  onBannerImageUpload?: () => void;
}

export function BannerImage({ onBannerImageUpload }: BannerImageProps) {
  const { data: bannerImage } = useBannerImage();
  const uploadBannerImage = useUploadBannerImage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [imageSrc, setImageSrc] = useState<string>("/images/banner.jpg");
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  // Debug logging
  console.log('Banner image data:', bannerImage);
  console.log('Banner URL:', bannerImage?.bannerUrl);
  console.log('API URL:', process.env.NEXT_PUBLIC_API_URL);

  // Handle image source logic
  useEffect(() => {
    if (bannerImage?.bannerUrl && !imageError) {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || "";
      const fullUrl = `${apiUrl}/${bannerImage.bannerUrl}`;
      setImageSrc(fullUrl);
    } else {
      setImageSrc("/images/banner.jpg");
    }
  }, [bannerImage, imageError]);


  const handleFileSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type (only images)
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPEG, PNG, or WebP)");
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    setIsUploading(true);
    setImageError(false); // Reset error state
    try {
      await uploadBannerImage.mutateAsync(file);
      toast.success("Banner image uploaded successfully!");
      // Reset file input
      event.target.value = "";
    } catch (error) {
      toast.error("Failed to upload banner image. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleEditClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="relative h-[200px] rounded-t-lg overflow-hidden">
      {/* Hidden file input for banner upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        onChange={handleFileSelect}
        className="hidden"
      />

      <Image
        src={imageSrc}
        alt="Profile Banner"
        className="object-cover w-full h-full"
        width={792}
        height={150}
        onError={(e) => {
          const failedSrc = e.currentTarget.src;
          console.warn('Banner image failed to load, switching to fallback:', failedSrc);
          setImageError(true);
          setImageSrc("/images/banner.jpg");
        }}
        onLoad={() => {
          console.log('Banner image loaded successfully:', imageSrc);
        }}
        unoptimized={true}
      />

      {/* Edit Banner Button */}
      {canEdit && (
        <div className="absolute top-3 right-4 group">
          <Button
            variant="transluse"
            size="sm"
            className="h-8 px-3 gap-2 opacity-80 text-white transition-opacity bg-black/20 hover:opacity-100 hover:bg-black/40"
            onClick={handleEditClick}
            disabled={isUploading}
          >
            {isUploading ? (
              <>
                <Upload className="size-3 animate-pulse" />
                Uploading...
              </>
            ) : (
              <>
                <Pencil className="size-3" />
                Edit Banner
              </>
            )}
          </Button>

          {/* Tooltip shown on hover */}
          <div className="pointer-events-none absolute -bottom-10 right-0 transform translate-y-0 opacity-0 group-hover:opacity-100 transition-opacity">
            <div className="bg-black/80 text-white text-xs px-2 py-1 rounded shadow-sm whitespace-nowrap">
              Max size 2MB · Recommended: 1200×400px
            </div>
          </div>
        </div>
      )}

      {/* Upload Progress Indicator */}
      {isUploading && (
        <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
          <div className="text-white text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white mx-auto mb-2"></div>
            <p className="text-sm">Uploading banner image...</p>
          </div>
        </div>
      )}
    </div>
  );
}
