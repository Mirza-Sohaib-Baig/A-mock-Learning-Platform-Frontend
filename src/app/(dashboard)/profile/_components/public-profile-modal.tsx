"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogTitle
} from "@/components/ui/dialog";
import { useBannerImage, useLearningGoals } from "@/hooks/use-profile";
import { useFilteredProfileData } from "@/hooks/use-profile-visibility";
import { Briefcase, Globe, Linkedin, X } from "lucide-react";

interface PublicProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PublicProfileModal({ isOpen, onClose }: PublicProfileModalProps) {
  const { filteredProfile, visibilitySettings } = useFilteredProfileData();
  const { data: bannerImage, isLoading: bannerLoading, error: bannerError } = useBannerImage();
  const { data: learningGoals } = useLearningGoals();


  if (!filteredProfile) return null;

  const profile = filteredProfile;


  // Get profile image URL - check multiple possible sources
  const profileImageUrl = profile.user?.imageUrl
    ? profile.user.imageUrl.startsWith('http') 
      ? profile.user.imageUrl 
      : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"}${profile.user.imageUrl.startsWith('/') ? '' : '/'}${profile.user.imageUrl}`
    : undefined;

  // Get banner image URL - check multiple possible sources
  const bannerImageUrl = bannerImage?.bannerUrl
    ? bannerImage.bannerUrl.startsWith('http')
      ? bannerImage.bannerUrl
      : `${process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api"}${bannerImage.bannerUrl.startsWith('/') ? '' : '/'}${bannerImage.bannerUrl}`
    : undefined;


  // Get user initials with better fallback logic
  const getInitials = () => {
    if (profile.user?.firstName && profile.user?.lastName) {
      return `${profile.user.firstName[0].toUpperCase()}${profile.user.lastName[0].toUpperCase()}`;
    } else if (profile.user?.firstName) {
      return profile.user.firstName.slice(0, 2).toUpperCase();
    } else if (profile.user?.email) {
      return profile.user.email.slice(0, 2).toUpperCase();
    }
    return "U";
  };
  
  const initials = getInitials();

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="w-[72vw] h-[85vh] overflow-y-auto p-0 !max-w-none sm:!max-w-none" showCloseButton={false}>
        <DialogTitle className="sr-only">
          Public Profile - {profile.user?.firstName} {profile.user?.lastName}
        </DialogTitle>
        
        {/* Custom Close Button positioned outside banner */}
        <button
          onClick={onClose}
          className="absolute top-2 right-1 z-50 backdrop-blur-sm hover:bg-white/90 rounded-full p-2 transition-all duration-200 shadow-lg"
        >
          <X className="w-4 h-4 text-gray-600" />
        </button>

        <div className="space-y-6 p-6">

          {/* Profile Header */}
          <div className="relative">
            {/* Banner Background */}
            <div 
              className="h-32 w-full rounded-lg"
              style={{
                backgroundImage: bannerImageUrl 
                  ? `url(${bannerImageUrl})` 
                  : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                backgroundColor: bannerImageUrl ? 'transparent' : '#667eea'
              }}
            />
            
            {/* Profile Info Overlay */}
            <div className="absolute -bottom-8 left-6">
              <Avatar className="h-16 w-16 border-4 border-white">
                <AvatarImage 
                  src={profileImageUrl} 
                  alt={`${profile.user?.firstName} ${profile.user?.lastName}`}
                  className="object-cover"
                />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-600 text-white text-lg font-semibold">
                  {initials}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>

          {/* User Info */}
          <div className="pt-8 px-2">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">
                  {profile.user?.firstName} {profile.user?.lastName}
                </h2>
              </div>
            </div>
          </div>

          {/* Bio Section */}
          {visibilitySettings.bioVisible && profile.bio && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Bio</h3>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-sm text-gray-700 leading-relaxed">
                  {profile.bio}
                </p>
              </div>
            </div>
          )}

          {/* Skills & Interest Section */}
          {visibilitySettings.skillsInterestsVisible && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Skills & Interest</h3>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                {profile.skillsAndInterests?.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {profile.skillsAndInterests.map((skill, index) => (
                      <span
                        key={index}
                        className="px-3 py-1 text-xs bg-blue-100 text-blue-800 rounded-full border border-blue-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No skills and interests added yet.</p>
                )}
              </div>
            </div>
          )}

          {/* Learning Goals Section */}
          {visibilitySettings.learningGoalsVisible && learningGoals && learningGoals.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Learning Goals</h3>
              <div className="bg-gray-50 border border-gray-200 rounded-lg">
                {learningGoals.map((goal, index) => (
                  <div key={goal.id} className={`p-4 ${index > 0 ? 'border-t border-gray-200' : ''}`}>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-medium text-gray-900">{goal.title}</h4>
                        <span className="text-xs text-gray-500">{goal.progressPercentage}%</span>
                      </div>
                      
                      {goal.description && (
                        <p className="text-xs text-gray-600">{goal.description}</p>
                      )}
                      
                      <div className="space-y-2">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                            style={{ width: `${goal.progressPercentage}%` }}
                          />
                        </div>
                        
                        <div className="flex items-center justify-between text-xs text-gray-500">
                          {goal.targetDate && (
                            <span>Target: {new Date(goal.targetDate).toLocaleDateString()}</span>
                          )}
                          <span>Progress: {goal.progressPercentage}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Profile Information Section */}
          {visibilitySettings.profileInformationVisible && (profile.linkedinUrl || profile.websiteUrl || profile.portfolioUrl) && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Contact Information</h3>
              <div className="bg-gray-50 border border-gray-200 rounded-lg">
                {profile.linkedinUrl && (
                  <div className="p-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                          <Linkedin className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-sm text-gray-700">LinkedIn</span>
                      </div>
                      <span className="text-sm text-gray-500">{profile.linkedinUrl}</span>
                    </div>
                  </div>
                )}
                {profile.websiteUrl && (
                  <div className={`p-3 ${profile.linkedinUrl ? 'border-t border-gray-200' : ''}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center">
                          <Globe className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-sm text-gray-700">Website</span>
                      </div>
                      <span className="text-sm text-gray-500">{profile.websiteUrl}</span>
                    </div>
                  </div>
                )}
                {profile.portfolioUrl && (
                  <div className={`p-3 ${(profile.linkedinUrl || profile.websiteUrl) ? 'border-t border-gray-200' : ''}`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                          <Briefcase className="w-3 h-3 text-white" />
                        </div>
                        <span className="text-sm text-gray-700">Portfolio</span>
                      </div>
                      <span className="text-sm text-gray-500">{profile.portfolioUrl}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Employment History Section */}
          {visibilitySettings.employmentHistoryVisible && (
            <div className="space-y-3">
              <h3 className="text-sm font-medium">Employment History</h3>
              <p className="text-sm text-muted-foreground">
                Employment history will be displayed here when available.
              </p>
            </div>
          )}

          {/* No visible content message */}
          {!visibilitySettings.bioVisible && 
           !visibilitySettings.skillsInterestsVisible && 
           !visibilitySettings.learningGoalsVisible && 
           !visibilitySettings.profileInformationVisible && 
           !visibilitySettings.employmentHistoryVisible && (
            <div className="text-center py-8">
              <p className="text-muted-foreground">
                No profile information is currently visible to the public.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Update your profile visibility settings to show more information.
              </p>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
