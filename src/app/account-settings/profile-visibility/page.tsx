"use client";

import { Switch } from "@/components/ui/switch";
import { useProfile, useUpdateProfileVisibility } from "@/hooks/use-profile";
import { ProfileVisibilitySettings } from "@/types/profile";
import { Briefcase, Globe, Linkedin } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function ProfileVisibilityPage() {
  const { data: profile, isLoading: profileLoading } = useProfile();
  const updateVisibilityMutation = useUpdateProfileVisibility();
  
  const [visibilitySettings, setVisibilitySettings] = useState<ProfileVisibilitySettings>({
    profileInformationVisible: true,
    bioVisible: true,
    skillsInterestsVisible: true,
    learningGoalsVisible: true,
    employmentHistoryVisible: false,
  });

  // Initialize visibility settings from profile data
  useEffect(() => {
    if (profile) {
      const settings: ProfileVisibilitySettings = {
        profileInformationVisible: profile.profileInformationVisible ?? true,
        bioVisible: profile.bioVisible ?? true,
        skillsInterestsVisible: profile.skillsInterestsVisible ?? true,
        learningGoalsVisible: profile.learningGoalsVisible ?? true,
        employmentHistoryVisible: profile.employmentHistoryVisible ?? false,
      };
      setVisibilitySettings(settings);
    }
  }, [profile]);

  const handleToggle = async (sectionId: keyof ProfileVisibilitySettings, value: boolean) => {
    const newSettings = {
      ...visibilitySettings,
      [sectionId]: value,
    };
    
    setVisibilitySettings(newSettings);

    try {
      await updateVisibilityMutation.mutateAsync({ [sectionId]: value });
      toast.success("Profile visibility updated successfully!");
    } catch (error) {
      console.error("Failed to update visibility settings:", error);
      toast.error("Failed to update visibility settings. Please try again.");
      // Revert the change on error
      setVisibilitySettings(visibilitySettings);
    }
  };

  if (profileLoading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">

      <div className="flex gap-6">
        {/* Left Column - Profile Visibility Settings */}
        <div className="flex-1 space-y-8 pr-6 border-r border-gray-200">
        {/* Profile Information Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-gray-900">Profile Information</h2>
            <Switch
              checked={visibilitySettings.profileInformationVisible}
              onCheckedChange={(checked) => handleToggle("profileInformationVisible", checked)}
              disabled={updateVisibilityMutation.isPending}
            />
          </div>
          
          <div className="bg-white rounded-lg border border-gray-200">
            {/* LinkedIn */}
            <div className="p-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                    <Linkedin className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-sm text-gray-700">LinkedIn</span>
                </div>
                <span className="text-sm text-gray-500">
                  {profile?.linkedinUrl || "https://www.linkedin.com/in/orshodhere/"}
                </span>
              </div>
            </div>
            
            {/* Website */}
            <div className="p-3 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center">
                    <Globe className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-sm text-gray-700">Website</span>
                </div>
                <span className="text-sm text-gray-500">
                  {profile?.websiteUrl || "www.example.com"}
                </span>
              </div>
            </div>
            
            {/* Portfolio */}
            <div className="p-3 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center">
                    <Briefcase className="w-3 h-3 text-white" />
                  </div>
                  <span className="text-sm text-gray-700">Portfolio</span>
                </div>
                <span className="text-sm text-gray-500">
                  {profile?.portfolioUrl || "www.example.com"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Other Profile Sections */}
        <div className="bg-white rounded-lg border border-gray-200">
          {/* Bio Section */}
          <div className="p-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-900">Bio</h2>
              <Switch
                checked={visibilitySettings.bioVisible}
                onCheckedChange={(checked) => handleToggle("bioVisible", checked)}
                disabled={updateVisibilityMutation.isPending}
              />
            </div>
          </div>

          {/* Skills & Interest Section */}
          <div className="p-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-900">Skill & Interest</h2>
              <Switch
                checked={visibilitySettings.skillsInterestsVisible}
                onCheckedChange={(checked) => handleToggle("skillsInterestsVisible", checked)}
                disabled={updateVisibilityMutation.isPending}
              />
            </div>
          </div>

          {/* Learning Goals Section */}
          <div className="p-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-900">Learning Goals</h2>
              <Switch
                checked={visibilitySettings.learningGoalsVisible}
                onCheckedChange={(checked) => handleToggle("learningGoalsVisible", checked)}
                disabled={updateVisibilityMutation.isPending}
              />
            </div>
          </div>

          {/* Employment History Section */}
          <div className="p-3 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-medium text-gray-900">Employment History</h2>
              <Switch
                checked={visibilitySettings.employmentHistoryVisible}
                onCheckedChange={(checked) => handleToggle("employmentHistoryVisible", checked)}
                disabled={updateVisibilityMutation.isPending}
              />
            </div>
          </div>
        </div>
        </div>

        {/* Right Column - Profile Completion & Learning Goals */}
        <div className="w-80 space-y-6 pl-6">
          {/* Profile Completion */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-medium text-gray-900">Profile Completion</h3>
              <span className="text-sm font-medium text-gray-900">85%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-blue-600 h-2 rounded-full" style={{ width: '85%' }}></div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-4">Quick Stats</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Courses Completed</span>
                <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">8</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Certificates Earned</span>
                <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">2</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-700">Study Streak</span>
                <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">10 Days</span>
              </div>
            </div>
          </div>

          {/* Set a weekly learning goal */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-900 mb-2">Set a weekly learning goal</h3>
            <p className="text-xs text-gray-600 mb-4">
              Setting a goal gives you direction and helps you stay on track — and you can update it anytime.
            </p>
            
            {/* Goal Options */}
            <div className="grid grid-cols-3 gap-2 mb-4">
              <div className="bg-blue-600 text-white p-3 rounded-lg text-center">
                <div className="text-lg mb-1">📚</div>
                <div className="text-xs font-medium">Casual</div>
                <div className="text-xs">3h</div>
              </div>
              <div className="bg-blue-600 text-white p-3 rounded-lg text-center">
                <div className="text-lg mb-1">🎯</div>
                <div className="text-xs font-medium">Regular</div>
                <div className="text-xs">7h</div>
              </div>
              <div className="bg-blue-600 text-white p-3 rounded-lg text-center">
                <div className="text-lg mb-1">🔥</div>
                <div className="text-xs font-medium">Intense</div>
                <div className="text-xs">10h</div>
              </div>
            </div>

            {/* Progress */}
            <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
              <span>Progress</span>
              <span>30%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5 mb-2">
              <div className="bg-gray-800 h-1.5 rounded-full" style={{ width: '30%' }}></div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
              <span>1/3h</span>
              <span>1w</span>
            </div>

            {/* Current Goal */}
            <div className="bg-gray-50 rounded-lg p-3 text-center">
              <div className="text-xs text-gray-500 mb-1">Current Goal</div>
              <div className="text-sm font-medium text-gray-900">Casual Learner</div>
              <div className="text-xs text-gray-500">3h / Week</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
