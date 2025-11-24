// Profile completion status
export interface ProfileCompletion {
  completionPercentage: number;
  totalQuestions: number;
  answeredQuestions: number;
  missingQuestions: string[];
}

// Profile questions and answers
export interface ProfileQuestion {
  id: string;
  questionText: string;
  label: string;
  description: string;
  questionType: string;
  options: string[];
  isActive: boolean;
  isRequired: boolean;
  sortOrder: number;
  weight: number;
  category: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileQuestionAnswer {
  id: string;
  question: {
    id: string;
    questionText: string;
    label: string;
    description: string;
    questionType: string;
    options: string[];
    isActive: boolean;
    isRequired: boolean;
    sortOrder: number;
    weight: number;
    category: string;
    createdAt: string;
    updatedAt: string;
  };
  answerValue: string;
  answerMetadata?: Record<string, any>;
  createdAt: string;
  updatedAt: string;
}

// Basic profile information
export interface UserProfile {
  id: string;
  user: {
    userId: string;
    firstName: string;
    lastName: string;
    imageUrl: string | null;
    email: string;
    username?: string; // Username is in the user object from the backend
  };
  bio?: string;
  linkedinUrl?: string;
  websiteUrl?: string;
  portfolioUrl?: string;
  phone?: string;
  username?: string; // Keep for backwards compatibility
  timezone?: string;
  resumePath?: string | null;
  skillsAndInterests: string[];
  careerStage?: string;
  // Profile visibility settings
  profileInformationVisible?: boolean;
  bioVisible?: boolean;
  skillsInterestsVisible?: boolean;
  learningGoalsVisible?: boolean;
  employmentHistoryVisible?: boolean;
  createdAt: string;
  updatedAt: string;
}

// Career objectives
export interface CareerObjective {
  id: string;
  title: string;
  description?: string;
  progressPercentage: number;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

// Learning goals
export interface LearningGoal {
  id: string;
  title: string;
  description?: string;
  progressPercentage: number;
  targetDate?: string;
  sortOrder: number;
  createdAt: string;
  updatedAt: string;
}

// Employment history
export interface EmploymentHistory {
  id: string;
  jobTitle: string;
  companyName: string;
  employmentType: string;
  workMode: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  location: string;
  createdAt: string;
  updatedAt: string;
}

// Certificates
export interface Certificate {
  id: string;
  title: string;
  description?: string;
  issuer: string;
  status: 'verified' | 'pending' | 'rejected';
  issueDate: string;
  metadata?: string;
  createdAt: string;
  updatedAt: string;
}

// Complete profile summary
export interface CompleteProfile {
  profile: UserProfile;
  questions: ProfileQuestion[];
  answers: ProfileQuestionAnswer[];
  careerObjectives: CareerObjective[];
  learningGoals: LearningGoal[];
  employmentHistory: EmploymentHistory[];
  certificates: Certificate[];
  completion: ProfileCompletion;
}

// API request/response types
export interface UpdateProfileRequest {
  bio?: string;
  linkedinUrl?: string;
  websiteUrl?: string;
  portfolioUrl?: string;
  phone?: string;
  username?: string;
  email?: string;
  timezone?: string;
  skillsAndInterests?: string[];
  careerStage?: string;
  // Profile visibility settings
  profileInformationVisible?: boolean;
  bioVisible?: boolean;
  skillsInterestsVisible?: boolean;
  learningGoalsVisible?: boolean;
  employmentHistoryVisible?: boolean;
}

// Profile visibility specific types
export interface ProfileVisibilitySettings {
  profileInformationVisible: boolean;
  bioVisible: boolean;
  skillsInterestsVisible: boolean;
  learningGoalsVisible: boolean;
  employmentHistoryVisible: boolean;
}

export interface UpdateProfileVisibilityRequest {
  profileInformationVisible?: boolean;
  bioVisible?: boolean;
  skillsInterestsVisible?: boolean;
  learningGoalsVisible?: boolean;
  employmentHistoryVisible?: boolean;
}

export interface PublicUserProfile {
  id: string;
  userId: string;
  bio?: string | null;
  linkedinUrl?: string | null;
  websiteUrl?: string | null;
  portfolioUrl?: string | null;
  phone?: string | null;
  skillsAndInterests: string[];
  careerStage?: string;
  profileInformationVisible: boolean;
  bioVisible: boolean;
  skillsInterestsVisible: boolean;
  learningGoalsVisible: boolean;
  employmentHistoryVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ProfileSectionVisibility {
  section: string;
  targetUserId: string;
  isVisible: boolean;
}

export interface CreateCareerObjectiveRequest {
  title: string;
  description?: string;
  progressPercentage: number;
  sortOrder: number;
}

export interface CreateLearningGoalRequest {
  title: string;
  description?: string;
  progressPercentage: number;
  targetDate?: string;
  sortOrder: number;
}

export interface CreateEmploymentRequest {
  jobTitle: string;
  companyName: string;
  employmentType: string;
  workMode: string;
  startDate: string;
  endDate?: string;
  isCurrent: boolean;
  location: string;
}

export interface CreateCertificateRequest {
  title: string;
  description?: string;
  issuer: string;
  status: 'verified' | 'pending' | 'rejected';
  issueDate: string;
  metadata?: string;
}

export interface AnswerQuestionRequest {
  questionId: string;
  answerValue: string;
  answerMetadata?: Record<string, any>;
} 