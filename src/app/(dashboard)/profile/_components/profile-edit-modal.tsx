"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
    useDeleteProfileImage,
    useProfile,
    useUpdateProfile,
    useUploadProfileImage,
} from "@/hooks/use-profile";
import { getProfileImageUrl } from "@/lib/utils";
import { Trash2, Upload } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { usePermission } from "@/hooks/use-permission";

interface ProfileEditModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProfileEditModal({
  open,
  onOpenChange,
}: ProfileEditModalProps) {
  const { data: profile } = useProfile();
  const updateProfile = useUpdateProfile();
  const uploadProfileImage = useUploadProfileImage();
  const deleteProfileImage = useDeleteProfileImage();
  
  // Check permission for Users.Profile.Update
  const { canEdit } = usePermission("Users", "Profile");

  const [profileEditForm, setProfileEditForm] = useState({
    bio: "",
    linkedinUrl: "",
    websiteUrl: "",
    portfolioUrl: "",
    phone: "",
  });

  const profileImageInputRef = useRef<HTMLInputElement>(null);

  // Initialize form when modal opens
  useEffect(() => {
    if (open && profile) {
      setProfileEditForm({
        bio: profile.bio || "",
        linkedinUrl: profile.linkedinUrl || "",
        websiteUrl: profile.websiteUrl || "",
        portfolioUrl: profile.portfolioUrl || "",
        phone: profile.phone || "",
      });
    }
  }, [open, profile]);

  const handleProfileImageUpload = () => {
    profileImageInputRef.current?.click();
  };

  const onProfileImageSelect = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error("Please select a valid image file (JPG, PNG, WebP, or GIF)");
      return;
    }

    // Validate file size (2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast.error("Image size must be less than 2MB");
      return;
    }

    try {
      await uploadProfileImage.mutateAsync(file);
      toast.success("Profile image uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload profile image. Please try again.");
    }

    // Reset file input
    event.target.value = "";
  };

  const handleDeleteProfileImage = async () => {
    try {
      await deleteProfileImage.mutateAsync();
      toast.success("Profile image removed successfully!");
    } catch (error) {
      console.error("Error deleting profile image:", error);
      toast.error("Failed to remove profile image. Please try again.");
    }
  };

  const handleSaveProfile = async () => {
    try {
      await updateProfile.mutateAsync(profileEditForm);
      toast.success("Profile updated successfully!");
      onOpenChange(false);
    } catch (error) {
      toast.error("Failed to update profile. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Profile</DialogTitle>
        </DialogHeader>
        <div className="space-y-6">
          {/* Profile Picture Section */}
          <div className="space-y-3">
            <Label className="text-sm font-medium">Profile Picture</Label>
            <div className="flex items-center gap-4">
              <Avatar className="size-20 border-2 border-gray-200">
                <AvatarImage
                  key={profile?.user?.imageUrl || "no-image"}
                  src={getProfileImageUrl(profile?.user?.imageUrl || null, true)}
                  className="bg-gray-300"
                />
                <AvatarFallback className="bg-gray-300 text-gray-600 text-lg font-semibold">
                  {profile?.user?.firstName?.[0]}
                  {profile?.user?.lastName?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={handleProfileImageUpload}
                    disabled={uploadProfileImage.isPending || deleteProfileImage.isPending}
                  >
                    <Upload className="size-4" />
                    {uploadProfileImage.isPending
                      ? "Uploading..."
                      : "Upload New Photo"}
                  </Button>
                  {profile?.user?.imageUrl && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                      onClick={handleDeleteProfileImage}
                      disabled={uploadProfileImage.isPending || deleteProfileImage.isPending}
                    >
                      <Trash2 className="size-4" />
                      {deleteProfileImage.isPending ? "Removing..." : "Remove Photo"}
                    </Button>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">
                  JPG, PNG, WebP or GIF. Max size 2MB. Recommended: 400×400px
                </p>
              </div>
            </div>
          </div>

          {/* Basic Information */}
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={profile?.user?.firstName || ""}
                  disabled
                  className="bg-gray-50"
                />
                <p className="text-xs text-muted-foreground">
                  First name cannot be changed
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={profile?.user?.lastName || ""}
                  disabled
                  className="bg-gray-50"
                />
                <p className="text-xs text-muted-foreground">
                  Last name cannot be changed
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                value={profile?.user?.email || ""}
                disabled
                className="bg-gray-50"
              />
              <p className="text-xs text-muted-foreground">
                Email cannot be changed
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                type="tel"
                placeholder="Enter your phone number"
                value={profileEditForm.phone}
                onChange={(e) =>
                  setProfileEditForm((prev) => ({
                    ...prev,
                    phone: e.target.value,
                  }))
                }
              />
            </div>
          </div>

          {/* Bio */}
          <div className="space-y-2">
            <Label htmlFor="bio">Bio</Label>
            <Textarea
              id="bio"
              placeholder="Tell us about yourself..."
              rows={4}
              value={profileEditForm.bio}
              onChange={(e) =>
                setProfileEditForm((prev) => ({
                  ...prev,
                  bio: e.target.value,
                }))
              }
            />
          </div>

          {/* Social Links */}
          <div className="space-y-4">
            <Label className="text-sm font-medium">Social Links</Label>
            <div className="space-y-3">
              <div className="space-y-2">
                <Label htmlFor="linkedin">LinkedIn URL</Label>
                <Input
                  id="linkedin"
                  type="url"
                  placeholder="https://linkedin.com/in/yourprofile"
                  value={profileEditForm.linkedinUrl}
                  onChange={(e) =>
                    setProfileEditForm((prev) => ({
                      ...prev,
                      linkedinUrl: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="website">Website URL</Label>
                <Input
                  id="website"
                  type="url"
                  placeholder="https://yourwebsite.com"
                  value={profileEditForm.websiteUrl}
                  onChange={(e) =>
                    setProfileEditForm((prev) => ({
                      ...prev,
                      websiteUrl: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="portfolio">Portfolio URL</Label>
                <Input
                  id="portfolio"
                  type="url"
                  placeholder="https://yourportfolio.com"
                  value={profileEditForm.portfolioUrl}
                  onChange={(e) =>
                    setProfileEditForm((prev) => ({
                      ...prev,
                      portfolioUrl: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSaveProfile}
              disabled={updateProfile.isPending || !canEdit}
              className="flex-1"
            >
              {updateProfile.isPending ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </DialogContent>

      {/* Hidden file input for profile image upload */}
      <input
        ref={profileImageInputRef}
        type="file"
        accept="image/*"
        onChange={onProfileImageSelect}
        className="hidden"
      />
    </Dialog>
  );
}
