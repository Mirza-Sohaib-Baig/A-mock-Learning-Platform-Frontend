"use client";

import { Button } from "@/components/ui/button";
import { useBannerImage, useUploadBannerImage } from "@/hooks/use-profile";
import { Pencil } from "lucide-react";
import Image from "next/image";

interface BannerImageProps {
  onBannerImageUpload: () => void;
}

export function BannerImage({ onBannerImageUpload }: BannerImageProps) {
  const { data: bannerImage } = useBannerImage();
  const uploadBannerImage = useUploadBannerImage();

  return (
    <div className="relative h-[200px] rounded-t-lg overflow-hidden">
      <Image
        src={
          bannerImage?.bannerUrl
            ? `${
                process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"
              }/uploads/${bannerImage.bannerUrl}`
            : "/images/banner.jpg"
        }
        alt="Profile Banner"
        className="object-cover w-full h-full"
        width={792}
        height={150}
      />
      {/* Edit Banner Button */}
      <Button
        variant="transluse"
        size="sm"
        className="absolute top-3 right-4 h-5 px-3 gap-1 opacity-30 text-white hover:opacity-100 transition-opacity"
        onClick={onBannerImageUpload}
        disabled={uploadBannerImage.isPending}
      >
        <Pencil className="size-3" />
        {uploadBannerImage.isPending ? "Uploading..." : "Edit"}
      </Button>
    </div>
  );
}
