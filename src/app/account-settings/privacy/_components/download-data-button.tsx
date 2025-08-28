"use client";

import { Button } from "@/components/ui/button";
import { useDownloadUserData } from "@/hooks/use-profile";
import { toast } from "sonner";

interface DownloadDataButtonProps {
  className?: string;
}

export function DownloadDataButton({ className }: DownloadDataButtonProps) {
  const downloadUserData = useDownloadUserData();

  const handleDownloadData = () => {
    downloadUserData.mutate(undefined, {
      onSuccess: () => {
        toast.success("Your data has been downloaded successfully!");
      },
      onError: (error: any) => {
        console.error("Download failed:", error);
        toast.error(
          error?.response?.data?.message ||
            "Failed to download your data. Please try again."
        );
      },
    });
  };

  return (
    <Button
      className={className}
      onClick={handleDownloadData}
      disabled={downloadUserData.isPending}
    >
      {downloadUserData.isPending ? "Downloading..." : "Download"}
    </Button>
  );
}
