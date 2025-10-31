/**
 * Reports Module Type Definitions
 * Matches backend API response structure from reports module
 */

// ========== Report Entity Types ==========

export type ReportType = "table" | "chart" | "summary";
export type OutputFormat = "pdf" | "excel" | "csv";
export type UserRole = "learner" | "student" | "instructor" | "coach" | "admin";
export type UserStatus = "active" | "inactive";
export type EnrollmentStatus = "enrolled" | "completed" | "suspended";
export type AssessmentType = "pre_assessment" | "post_assessment" | "quiz" | "proctored" | "practicum" | "rq";
export type SortBy = "learnerName" | "courseName" | "completionRate" | "enrollmentDate";
export type SortOrder = "ASC" | "DESC";
export type DateRangePreset = "monthly" | "quarterly" | "yearly" | "custom";

// ========== Filter DTOs ==========

export interface DateRangeFilter {
  from: string; // YYYY-MM-DD format
  to: string;   // YYYY-MM-DD format
}

export interface EngagementMetrics {
  loginFrequency?: boolean;
  activityHours?: boolean;
}

export interface EvaluationMetrics {
  scores?: boolean;
  grades?: boolean;
  attempts?: boolean;
}

export interface EmploymentMetrics {
  employmentStatus?: boolean;
  wages?: boolean;
}

export interface CompletionMetrics {
  courseCompletion?: boolean;
}

export interface DemographicMetrics {
  age?: boolean;
  gender?: boolean;
  ethnicity?: boolean;
  region?: boolean;
}

// ========== Generate Report DTO ==========

export interface GenerateReportDto {
  title: string;
  userRoles?: UserRole[];
  statuses?: (UserStatus | EnrollmentStatus)[];
  courseIds?: string[];
  enrollmentDateRange?: DateRangeFilter;
  assessmentTypes?: AssessmentType[];
  engagementMetrics?: EngagementMetrics;
  evaluationMetrics?: EvaluationMetrics;
  employmentMetrics?: EmploymentMetrics;
  completionMetrics?: CompletionMetrics;
  demographicMetrics?: DemographicMetrics;
  organizationIds?: string[];
  dateRange?: DateRangeFilter;
  sortBy?: SortBy;
  sortOrder?: SortOrder;
  reportType?: ReportType;
  exportFormat?: OutputFormat;
}

// ========== Report Response DTOs ==========

export interface ReportDto {
  reportId: string;
  title: string;
  createdBy: string;
  generatedAt: string; // ISO 8601 timestamp
  filterSummary: string;
  reportType: ReportType;
  outputFormat: OutputFormat;
}

export interface ReportDataDto {
  columns: string[];
  rows: (string | number)[][];
  totalRecords: number;
}

export interface ReportResponseDto {
  report: ReportDto;
  data: ReportDataDto;
}

export interface ReportListDto {
  reports: ReportDto[];
  totalReports: number;
}

// ========== API Response Wrapper ==========

export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

// ========== UI State Types ==========

export interface ReportFilters {
  userRoles: UserRole[];
  statuses: (UserStatus | EnrollmentStatus)[];
  courseIds: string[];
  enrollmentDateRange: DateRangeFilter | null;
  assessmentTypes: AssessmentType[];
  engagementMetrics: EngagementMetrics;
  evaluationMetrics: EvaluationMetrics;
  employmentMetrics: EmploymentMetrics;
  completionMetrics: CompletionMetrics;
  demographicMetrics: DemographicMetrics;
  organizationIds: string[];
  dateRange: DateRangeFilter | null;
}

export interface ReportOptions {
  title: string;
  reportType: ReportType;
  dateRangePreset: DateRangePreset;
  sortBy: SortBy;
  sortOrder: SortOrder;
  exportFormat: OutputFormat;
}

// ========== Helper Type Guards ==========

export function isValidUserRole(role: string): role is UserRole {
  return ["learner", "student", "instructor", "coach", "admin"].includes(role);
}

export function isValidAssessmentType(type: string): type is AssessmentType {
  return ["pre_assessment", "post_assessment", "quiz", "proctored", "practicum", "rq"].includes(type);
}

