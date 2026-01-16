"use client";

import { Button } from "@/components/ui/button";
import { useDeleteResume, useResume } from "@/hooks/use-profile";
import { Download, Share2, Trash2 } from "lucide-react";
import { useState } from "react";
import { PublicProfileModal } from "./public-profile-modal";
import { usePermission } from "@/hooks/use-permission";

interface ProfileActionsProps {
  onResumeUpload: () => void;
  isUploading: boolean;
}

export function ProfileActions({
  onResumeUpload,
  isUploading,
}: ProfileActionsProps) {
  const { data: resume } = useResume();
  const deleteResume = useDeleteResume();
  const [showPublicModal, setShowPublicModal] = useState(false);
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  const handleDeleteResume = async () => {
    try {
      await deleteResume.mutateAsync();
      // Success toast will be handled by the hook
    } catch (error) {
      // Error toast will be handled by the hook
    }
  };

  const handleDownloadResume = () => {
    if (resume?.downloadUrl) {
      // Open download URL in new tab
      window.open(
        `${process.env.NEXT_PUBLIC_API_URL}${resume.downloadUrl}`,
        "_blank"
      );
    }
  };

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
      {resume ? (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            className="gap-2"
            onClick={handleDownloadResume}
          >
            <Download className="w-3 h-3" />
            Download Resume
          </Button>
          {canEdit && (
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-red-600 hover:text-red-700"
              onClick={handleDeleteResume}
              disabled={deleteResume.isPending}
            >
              <Trash2 className="w-3 h-3" />
              {deleteResume.isPending ? "Deleting..." : "Delete"}
            </Button>
          )}
        </div>
      ) : (
        canEdit && (
          <Button
            variant="link"
            size="sm"
            className="text-foreground"
            onClick={onResumeUpload}
            disabled={isUploading}
          >
            {isUploading ? "Uploading..." : "Upload Resume"}
          </Button>
        )
      )}
      <div className="flex gap-3">
        <Button 
          variant="outline" 
          size="sm"
          onClick={() => setShowPublicModal(true)}
        >
          View as Public
        </Button>
        <Button size="sm">
          <Share2 className="w-3 h-3" />
          Share Profile
        </Button>
      </div>

      <PublicProfileModal
        isOpen={showPublicModal}
        onClose={() => setShowPublicModal(false)}
      />
    </div>
  );
}
