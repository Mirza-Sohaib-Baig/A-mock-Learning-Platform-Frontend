// RQ Resilience Types based on API documentation

export type RQQuestionType =
  | "short_text"
  | "long_text"
  | "single_choice"
  | "multiple_choice"
  | "likert_scale"
  | "ranking"
  | "true_false"
  | "rating";

export type RQAssessmentStatus = "draft" | "published" | "archived";

export type RQResponseStatus = "in_progress" | "completed";

export interface RQResilienceAssessment {
  assessmentId: string;
  title: string;
  description?: string;
  instructions?: string;
  courseId: string;
  organizationId?: string;
  createdBy?: string;
  status: RQAssessmentStatus;
  publishedAt?: Date;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  sections?: RQAssessmentSection[];
  responses?: RQAssessmentResponse[];
}

export interface RQAssessmentSection {
  sectionId: string;
  assessmentId: string;
  title: string;
  description?: string;
  order: number;
  createdAt: Date;
  updatedAt: Date;
  questions?: RQAssessmentQuestion[];
}

export interface RQAssessmentQuestion {
  questionId: string;
  sectionId: string;
  questionText: string;
  questionType: RQQuestionType;
  order: number;
  isRequired: boolean;
  options?: any;
  settings?: any;
  createdAt: Date;
  updatedAt: Date;
}

export interface RQAssessmentResponse {
  responseId: string;
  assessmentId: string;
  userId: string;
  startedAt: Date;
  submittedAt?: Date;
  status: RQResponseStatus;
  createdAt: Date;
  updatedAt: Date;
  answers?: RQAssessmentAnswer[];
}

export interface RQAssessmentAnswer {
  answerId: string;
  responseId: string;
  questionId: string;
  answerValue: any;
  createdAt: Date;
  updatedAt: Date;
}

// DTOs for API requests
export interface CreateAssessmentDto {
  title: string;
  description?: string;
  instructions?: string;
  courseId: string;
}

export interface UpdateAssessmentDto {
  title?: string;
  description?: string;
  instructions?: string;
  isActive?: boolean;
}

export interface CreateSectionDto {
  title: string;
  description?: string;
  order: number;
}

export interface UpdateSectionDto {
  title?: string;
  description?: string;
  order?: number;
}

export interface CreateQuestionDto {
  questionText: string;
  questionType: RQQuestionType;
  order: number;
  isRequired: boolean;
  options?: any;
  settings?: any;
}

export interface UpdateQuestionDto {
  questionText?: string;
  questionType?: RQQuestionType;
  order?: number;
  isRequired?: boolean;
  options?: any;
  settings?: any;
}

export interface SaveAnswersDto {
  questionId: string;
  answerValue: any;
}

export interface ReorderQuestionsDto {
  questionIds: string[];
}

// API Response interfaces
export interface AssessmentsListResponse {
  items: RQResilienceAssessment[];
  total: number;
  page?: number;
  limit?: number;
  totalPages?: number;
}

export interface AssessmentsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: RQAssessmentStatus;
  courseId?: string;
}
