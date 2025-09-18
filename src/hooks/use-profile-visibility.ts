import { ProfileVisibilitySettings } from "@/types/profile";
import { useProfile } from "./use-profile";

/**
 * Custom hook for managing profile visibility settings
 * Provides easy access to visibility settings and utility functions
 */
export function useProfileVisibility() {
  const { data: profile, isLoading } = useProfile();

  // Get current visibility settings with defaults
  const visibilitySettings: ProfileVisibilitySettings = {
    profileInformationVisible: profile?.profileInformationVisible ?? true,
    bioVisible: profile?.bioVisible ?? true,
    skillsInterestsVisible: profile?.skillsInterestsVisible ?? true,
    learningGoalsVisible: profile?.learningGoalsVisible ?? true,
    employmentHistoryVisible: profile?.employmentHistoryVisible ?? false,
  };

  // Utility function to check if a specific section is visible
  const isSectionVisible = (section: keyof ProfileVisibilitySettings): boolean => {
    return visibilitySettings[section];
  };

  // Utility function to check if profile information (LinkedIn, Website, Portfolio) is visible
  const isProfileInfoVisible = (): boolean => {
    return visibilitySettings.profileInformationVisible;
  };

  // Utility function to check if bio is visible
  const isBioVisible = (): boolean => {
    return visibilitySettings.bioVisible;
  };

  // Utility function to check if skills and interests are visible
  const areSkillsInterestsVisible = (): boolean => {
    return visibilitySettings.skillsInterestsVisible;
  };

  // Utility function to check if learning goals are visible
  const areLearningGoalsVisible = (): boolean => {
    return visibilitySettings.learningGoalsVisible;
  };

  // Utility function to check if employment history is visible
  const isEmploymentHistoryVisible = (): boolean => {
    return visibilitySettings.employmentHistoryVisible;
  };

  // Get visibility status for all sections
  const getAllVisibilityStatus = () => {
    return {
      profileInformation: isProfileInfoVisible(),
      bio: isBioVisible(),
      skillsInterests: areSkillsInterestsVisible(),
      learningGoals: areLearningGoalsVisible(),
      employmentHistory: isEmploymentHistoryVisible(),
    };
  };

  return {
    visibilitySettings,
    isLoading,
    isSectionVisible,
    isProfileInfoVisible,
    isBioVisible,
    areSkillsInterestsVisible,
    areLearningGoalsVisible,
    isEmploymentHistoryVisible,
    getAllVisibilityStatus,
  };
}

/**
 * Hook for checking another user's profile visibility
 * Useful when viewing public profiles
 */
export function usePublicProfileVisibility(userId: string) {
  const { data: publicProfile, isLoading } = useProfile(); // This would need to be updated to fetch public profile

  // For now, return default visibility since we'd need the public profile endpoint
  const defaultVisibility: ProfileVisibilitySettings = {
    profileInformationVisible: true,
    bioVisible: true,
    skillsInterestsVisible: true,
    learningGoalsVisible: true,
    employmentHistoryVisible: false,
  };

  return {
    visibilitySettings: defaultVisibility,
    isLoading,
  };
}

/**
 * Hook to get filtered profile data based on visibility settings
 * Returns only the data that should be visible to public users
 */
export function useFilteredProfileData() {
  const { data: profile, isLoading } = useProfile();
  const { visibilitySettings } = useProfileVisibility();

  const filteredProfile = profile ? {
    ...profile,
    // Apply visibility filtering
    bio: visibilitySettings.bioVisible ? profile.bio : null,
    linkedinUrl: visibilitySettings.profileInformationVisible ? profile.linkedinUrl : null,
    websiteUrl: visibilitySettings.profileInformationVisible ? profile.websiteUrl : null,
    portfolioUrl: visibilitySettings.profileInformationVisible ? profile.portfolioUrl : null,
    phone: visibilitySettings.profileInformationVisible ? profile.phone : null,
    skillsAndInterests: visibilitySettings.skillsInterestsVisible ? profile.skillsAndInterests : [],
  } : null;

  return {
    filteredProfile,
    isLoading,
    visibilitySettings,
  };
}
