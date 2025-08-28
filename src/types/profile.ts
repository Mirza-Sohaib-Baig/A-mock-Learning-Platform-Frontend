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
  };
  bio?: string;
  linkedinUrl?: string;
  websiteUrl?: string;
  portfolioUrl?: string;
  phone?: string;
  username?: string;
  resumePath?: string | null;
  skillsAndInterests: string[];
  careerStage?: string;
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
  skillsAndInterests?: string[];
  careerStage?: string;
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