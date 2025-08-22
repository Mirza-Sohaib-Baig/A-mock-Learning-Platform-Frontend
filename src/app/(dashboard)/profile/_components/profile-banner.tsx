"use client";

import {
  EmailIcon,
  LinkedinIcon,
  PhoneIcon,
  PortfolioIcon,
  WebsiteIcon,
} from "@/components/icons";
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
  useBannerImage,
  useDeleteProfileImage,
  useDeleteResume,
  useProfile,
  useProfileCompletionCalculation,
  useResume,
  useUpdateProfile,
  useUploadBannerImage,
  useUploadProfileImage,
  useUploadResume,
} from "@/hooks/use-profile";
import { useUser } from "@/hooks/use-user";
import { Download, Pencil, Share2, Trash2, Upload } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { toast } from "sonner";

export function ProfileBanner() {
  const router = useRouter();
  const { data: profile, isLoading } = useProfile();
  const { user } = useUser();
  const { completionPercentage, isComplete, missingQuestions } =
    useProfileCompletionCalculation();
  const updateProfile = useUpdateProfile();
  const uploadResume = useUploadResume();
  const deleteResume = useDeleteResume();
  const { data: resume } = useResume();
  const { data: bannerImage } = useBannerImage();
  const uploadProfileImage = useUploadProfileImage();
  const deleteProfileImage = useDeleteProfileImage();
  const uploadBannerImage = useUploadBannerImage();

  // Profile edit modal state
  const [isProfileEditModalOpen, setIsProfileEditModalOpen] = useState(false);
  const [profileEditForm, setProfileEditForm] = useState({
    bio: "",
    linkedinUrl: "",
    websiteUrl: "",
    portfolioUrl: "",
    phone: "",
  });

  // File input ref for resume upload
  const fileInputRef = useRef<HTMLInputElement>(null);
  const profileImageInputRef = useRef<HTMLInputElement>(null);
  const bannerImageInputRef = useRef<HTMLInputElement>(null);

  // Handle opening profile edit modal
  const handleEditProfile = () => {
    setProfileEditForm({
      bio: profile?.bio || "",
      linkedinUrl: profile?.linkedinUrl || "",
      websiteUrl: profile?.websiteUrl || "",
      portfolioUrl: profile?.portfolioUrl || "",
      phone: profile?.phone || "",
    });
    setIsProfileEditModalOpen(true);
  };

  const handleProfileCompletionClick = () => {
    router.push("/signup/onboarding");
  };

  // Handle saving profile changes
  const handleSaveProfile = async () => {
    try {
      await updateProfile.mutateAsync(profileEditForm);
      toast.success("Profile updated successfully!");
      setIsProfileEditModalOpen(false);
    } catch (error) {
      toast.error("Failed to update profile. Please try again.");
    }
  };

  // Handle resume upload
  const handleResumeUpload = () => {
    fileInputRef.current?.click();
  };

  const handleProfileImageUpload = () => {
    profileImageInputRef.current?.click();
  };

  const handleBannerImageUpload = () => {
    bannerImageInputRef.current?.click();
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

  const onBannerImageSelect = async (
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

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Banner image size must be less than 5MB");
      return;
    }

    try {
      await uploadBannerImage.mutateAsync(file);
      toast.success("Banner image uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload banner image. Please try again.");
    }

    // Reset file input
    event.target.value = "";
  };

  const handleDeleteResume = async () => {
    try {
      await deleteResume.mutateAsync();
      toast.success("Resume deleted successfully!");
    } catch (error) {
      toast.error("Failed to delete resume. Please try again.");
    }
  };

  const handleDownloadResume = () => {
    if (resume?.downloadUrl) {
      // Open download URL in new tab
      window.open(resume.downloadUrl, "_blank");
    } else {
      toast.error("Download URL not available");
    }
  };

  const onFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "text/plain",
      "application/rtf",
    ];
    if (!allowedTypes.includes(file.type)) {
      toast.error(
        "Please select a valid file type (PDF, DOC, DOCX, TXT, or RTF)"
      );
      return;
    }

    // Validate file size (5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size must be less than 5MB");
      return;
    }

    try {
      await uploadResume.mutateAsync({
        file,
        title: "Resume",
        description: "Uploaded resume",
      });

      toast.success("Resume uploaded successfully!");
    } catch (error) {
      toast.error("Failed to upload resume. Please try again.");
    }

    // Reset file input
    event.target.value = "";
  };

  // Get user's display name from profile data
  const displayName =
    profile?.user?.firstName && profile?.user?.lastName
      ? `${profile.user.firstName} ${profile.user.lastName}`
      : user?.username || "Complete Your Profile";

  const userEmail = profile?.user?.email || user?.email || "Add your email";

  return (
    <div className="relative">
      {/* Banner Image */}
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
          onClick={handleBannerImageUpload}
          disabled={uploadBannerImage.isPending}
        >
          <Pencil className="size-3" />
          {uploadBannerImage.isPending ? "Uploading..." : "Edit"}
        </Button>
      </div>

      {/* Profile Content */}
      <div className="relative bg-background rounded-b-lg pt-12 pb-6 px-6">
        {/* Profile Avatar */}
        <Avatar className="absolute -top-14 left-3 size-28 border-4 border-white">
          <AvatarImage
            src={
              profile?.user?.imageUrl
                ? `${
                    process.env.NEXT_PUBLIC_API_URL ||
                    "http://localhost:4000/api"
                  }/uploads/${profile.user.imageUrl}`
                : ""
            }
            className="bg-gray-300"
          />
          <AvatarFallback className="bg-gray-300 text-gray-600 text-2xl font-semibold">
            {profile?.user?.firstName?.[0]}
            {profile?.user?.lastName?.[0]}
          </AvatarFallback>
        </Avatar>

        {/* Edit Profile Button */}
        <div className="absolute top-6 right-6">
          <Button
            variant="ghost"
            size="sm"
            className="text-[#333] gap-1"
            onClick={handleEditProfile}
          >
            <Pencil className="size-3" />
            Edit
          </Button>
        </div>

        {/* User Info */}
        <div className="mt-4">
          {/* Username and Contact Info Row */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-2 gap-3">
            {/* Left side - Username and badge */}
            <div className="flex items-center gap-3">
              <h1 className="text-base font-semibold text-foreground">
                {isLoading ? "Loading..." : displayName}
              </h1>
              <div className="h-5 px-2 flex items-center justify-center rounded-[10px] border bg-gradient-faded">
                <span className="text-[10px] font-medium text-gradient">
                  Upgrade Premium
                </span>
              </div>
            </div>

            {/* Right side - Contact Info */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-8">
              <div className="flex items-center gap-2">
                <EmailIcon className="w-5 h-[14px] text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  {isLoading ? "Loading..." : userEmail}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <PhoneIcon className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  {isLoading
                    ? "Loading..."
                    : profile?.phone || "Add your phone"}
                </span>
              </div>
            </div>
          </div>

          <p className="text-xs text-[#989898] dark:text-gray-400 mb-4">
            #{profile?.user?.userId?.slice(-8) || "Loading..."}
          </p>

          {/* Social Links and Action Buttons */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6 gap-4">
            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-4 sm:gap-8">
              <div className="flex items-center gap-2">
                <LinkedinIcon className="w-5 h-5" />
                {profile?.linkedinUrl ? (
                  <a
                    href={profile.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium hover:text-blue-800 hover:underline cursor-pointer text-muted-forground"
                  >
                    LinkedIn
                  </a>
                ) : (
                  <span className="text-xs font-medium text-muted-forground">
                    Add LinkedIn
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <WebsiteIcon className="w-5 h-[18px]" />
                {profile?.websiteUrl ? (
                  <a
                    href={profile.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium hover:text-blue-800 hover:underline cursor-pointer text-muted-forground"
                  >
                    Website
                  </a>
                ) : (
                  <span className="text-xs font-medium text-muted-forground">
                    Add Website
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <PortfolioIcon className="w-5 h-[18px]" />
                {profile?.portfolioUrl ? (
                  <a
                    href={profile.portfolioUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium hover:text-blue-800 hover:underline cursor-pointer text-muted-forground"
                  >
                    Portfolio
                  </a>
                ) : (
                  <span className="text-xs font-medium text-muted-forground">
                    Add Portfolio
                  </span>
                )}
              </div>
            </div>

            {/* Action Buttons */}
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
                    {resume.fileName || "Download Resume"}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2 text-red-600 hover:text-red-700"
                    onClick={handleDeleteResume}
                  >
                    <Trash2 className="w-3 h-3" />
                    Delete
                  </Button>
                </div>
              ) : (
                <Button
                  variant="link"
                  size="sm"
                  className="text-foreground"
                  onClick={handleResumeUpload}
                  disabled={uploadResume.isPending}
                >
                  {uploadResume.isPending ? "Uploading..." : "Upload Resume"}
                </Button>
              )}
              <div className="flex gap-3">
                <Button variant="outline" size="sm">
                  View as Public
                </Button>
                <Button size="sm">
                  <Share2 className="w-3 h-3" />
                  Share Profile
                </Button>
              </div>
            </div>
          </div>

          {/* Profile Progress */}
          <div className="flex items-center justify-between mb-2">
            <button
              onClick={handleProfileCompletionClick}
              className="text-xs font-medium text-[#333] dark:text-gray-300 hover:text-primary cursor-pointer transition-colors"
            >
              Profile completed
            </button>
            <span className="text-xs font-semibold text-[#333] dark:text-gray-300">
              {completionPercentage}%
            </span>
          </div>
          <div className="relative w-full h-1.5 bg-[#EAEAEA] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient rounded-full transition-all"
              style={{ width: `${completionPercentage}%` }}
            />
          </div>

          {/* Profile Completion Message */}
          {!isComplete && (
            <div className="mt-3 text-center">
              <p className="text-xs text-muted-foreground mb-2">
                {missingQuestions.length > 0
                  ? `Complete ${missingQuestions.length} required question${
                      missingQuestions.length > 1 ? "s" : ""
                    } to finish your profile`
                  : "Complete your profile to unlock more features"}
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleProfileCompletionClick}
                className="text-xs"
              >
                Complete Profile
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Profile Edit Modal */}
      <Dialog
        open={isProfileEditModalOpen}
        onOpenChange={setIsProfileEditModalOpen}
      >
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
                    src={
                      profile?.user?.imageUrl
                        ? `${
                            process.env.NEXT_PUBLIC_API_URL ||
                            "http://localhost:4000/api"
                          }/uploads/${profile.user.imageUrl}`
                        : ""
                    }
                    className="bg-gray-300"
                  />
                  <AvatarFallback className="bg-gray-300 text-gray-600 text-lg font-semibold">
                    {profile?.user?.firstName?.[0]}
                    {profile?.user?.lastName?.[0]}
                  </AvatarFallback>
                </Avatar>
                <div className="space-y-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={handleProfileImageUpload}
                    disabled={uploadProfileImage.isPending}
                  >
                    <Upload className="size-4" />
                    {uploadProfileImage.isPending
                      ? "Uploading..."
                      : "Upload New Photo"}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    JPG, PNG, WebP or GIF. Max size 2MB.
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
                onClick={() => setIsProfileEditModalOpen(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSaveProfile}
                disabled={updateProfile.isPending}
                className="flex-1"
              >
                {updateProfile.isPending ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Hidden file input for resume upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.rtf"
        onChange={onFileSelect}
        className="hidden"
      />

      {/* Hidden file input for profile image upload */}
      <input
        ref={profileImageInputRef}
        type="file"
        accept="image/*"
        onChange={onProfileImageSelect}
        className="hidden"
      />

      {/* Hidden file input for banner image upload */}
      <input
        ref={bannerImageInputRef}
        type="file"
        accept="image/*"
        onChange={onBannerImageSelect}
        className="hidden"
      />
    </div>
  );
}
