"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { BannerImage } from "./banner-image";
import { FileUploadInputs, FileUploadInputsRef } from "./file-upload-inputs";
import { ProfileActions } from "./profile-actions";
import { ProfileAvatar } from "./profile-avatar";
import { ProfileEditModal } from "./profile-edit-modal";
import { ProfileHeader } from "./profile-header";
import { ProfileProgress } from "./profile-progress";

export function ProfileBanner() {
  const router = useRouter();
  const fileUploadRef = useRef<FileUploadInputsRef>(null);

  // Profile edit modal state
  const [isProfileEditModalOpen, setIsProfileEditModalOpen] = useState(false);

  const handleProfileCompletionClick = () => {
    router.push("/signup/onboarding");
  };

  const handleEditProfile = () => {
    setIsProfileEditModalOpen(true);
  };

  const handleProfileImageUpload = () => {
    // This will be handled by the ProfileEditModal component
    console.log("Profile image upload triggered");
  };

  const handleResumeUpload = () => {
    // Trigger the file input dialog
    fileUploadRef.current?.openFileDialog();
  };

  return (
    <div className="relative">
      {/* Banner Image */}
      <BannerImage />

      {/* Profile Content */}
      <div className="relative bg-background rounded-b-lg pt-12 pb-6 px-6">
        {/* Profile Avatar */}
        <ProfileAvatar onProfileImageUpload={handleProfileImageUpload} />

        {/* Profile Header with Info */}
        <ProfileHeader onEditProfile={handleEditProfile} />

        {/* Profile Actions */}
        <div className="flex justify-end mb-6">
          <ProfileActions
            onResumeUpload={handleResumeUpload}
            isUploading={false}
          />
        </div>

        {/* Profile Progress */}
        <ProfileProgress
          onProfileCompletionClick={handleProfileCompletionClick}
        />
      </div>

      {/* Profile Edit Modal */}
      <ProfileEditModal
        open={isProfileEditModalOpen}
        onOpenChange={setIsProfileEditModalOpen}
      />

      {/* File Upload Inputs */}
      <FileUploadInputs
        ref={fileUploadRef}
        onResumeUpload={handleResumeUpload}
      />
    </div>
  );
}
