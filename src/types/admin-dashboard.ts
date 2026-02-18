// Admin Dashboard Types - Updated to match Superadmin Dashboard API response structure

// Total Customers from Superadmin API
export interface TotalCustomers {
  total: number;
  active: number;
  inactive: number;
}

// Total Users from Superadmin API
export interface TotalUsers {
  total: number;
  active: number;
  inactive: number;
}

// Top Course from Superadmin API
export interface TopCourse {
  courseId: string;
  title: string;
  learnersCount: number;
  organizationId: string | null;
  organizationName: string | null;
}

// Total Enrolled Courses from Superadmin API
export interface TotalEnrolledCourses {
  totalEnrollments: number;
  topCourses: TopCourse[];
}

// Course Popularity Visualization from Superadmin API
export interface CoursePopularityVisualizationItem {
  courseId: string;
  courseName: string;
  learnersEnrolled: number;
  learnersCompleted?: number;
  organizationId: string | null;
  organizationName: string | null;
}

export interface CoursePopularityVisualization {
  courses: CoursePopularityVisualizationItem[];
  filterPeriod: string;
  complete?: number;
}

// Instructor Statistics from Superadmin API
export interface InstructorStatistic {
  instructorId: string;
  instructorName: string;
  organizationName: string | null;
  totalStudentsTaught: number;
  totalAssignedCourses: number;
  activeLearners: number;
}

export interface InstructorStatistics {
  total: number;
  instructors: InstructorStatistic[];
}

// Admin V3 Dashboard Types
export interface TotalLearners {
  total: number;
  active: number;
  inactive: number;
}

export interface TotalCourses {
  total: number;
}

export interface AdminTopCourse {
  courseId: string;
  title: string;
  learnersEnrolled: number;
  rank: number;
}

export interface AdminTotalEnrolledCourses {
  totalEnrollments: number;
  topCourses: AdminTopCourse[];
}

export interface TotalInstructors {
  total: number;
  active: number;
  inactive: number;
}

export interface TotalCoach {
  total: number;
  active: number;
  inactive: number;
}

export interface TotalCase {
  total: number;
  unresolved: number;
}

// Admin V3 Dashboard Data
export interface AdminV3DashboardData {
  totalLearners: TotalLearners;
  totalCourses: TotalCourses;
  totalEnrolledCourses: AdminTotalEnrolledCourses;
  totalInstructors: TotalInstructors;
  totalCoach: TotalCoach;
  totalCase: TotalCase;
}

// Main Dashboard Data from Superadmin API
export interface AdminDashboardData {
  totalCustomers?: TotalCustomers;
  totalUsers?: TotalUsers;
  totalEnrolledCourses?: TotalEnrolledCourses;
  instructorStatistics?: InstructorStatistics;
  coursePopularityVisualization?: CoursePopularityVisualization;
  // Admin V3 fields
  totalLearners?: TotalLearners;
  totalCourses?: TotalCourses;
  totalInstructors?: TotalInstructors;
  totalCoach?: TotalCoach;
  totalCase?: TotalCase;
  // Legacy fields for backward compatibility
  keyMetrics?: any;
  coursePopularity?: any;
  recentCourses?: any;
}

// API Response wrappers
export interface AdminDashboardResponse {
  code: number;
  status: string;
  message: string;
  data: AdminDashboardData;
}

// For backward compatibility - keeping CoursePopularityData for chart component
export interface CoursePopularityItem {
  courseName: string;
  learnersEnrolled: number;
  learnersCompleted?: number;
}

export interface CoursePopularityData {
  courses: CoursePopularityItem[];
  filterPeriod: string;
  complete?: number;
}

export interface CoursePopularityResponse {
  code: number;
  status: string;
  message: string;
  data: CoursePopularityData;
}

// Legacy types for backward compatibility (if needed)
export interface UserStats {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  usersByRole: {
    superadmin: number;
    learner: number;
    student: number;
    instructor: number;
    admin: number;
  };
  usersByStatus: {
    [key: string]: number;
  };
}

export interface CourseStats {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  coursesByLevel: { [key: string]: number };
  coursesByLanguage: { [key: string]: number };
  coursesByDeliveryMode: { [key: string]: number };
  totalEnrollments: number;
  averageEnrollmentsPerCourse: number;
  popularCourses: PopularCourse[];
}

export interface ExamStats {
  totalExams: number;
  publishedExams: number;
  draftExams: number;
  examsByType: {
    practice_assignment: number;
    proctored: number;
    practicum: number;
  };
  totalAttempts: number;
  averageScore: number;
  passRate: number;
}

export interface ResourceStats {
  totalResources: number;
  resourcesByType: { [key: string]: number };
  totalDownloads: number;
  topResources: any[];
}

export interface SystemStats {
  totalStorageUsed: number;
  activeSessions: number;
  systemUptime: number;
  lastBackupDate: string;
  databaseSize: number;
}

export interface RecentCourseCreation {
  courseId: string;
  title: string;
  instructorName: string;
  createdAt: string;
  learnerCount: number;
  status: string;
}

export interface RecentActivity {
  recentRegistrations: any[];
  recentCourseCreations: RecentCourseCreation[];
  recentExamCompletions: any[];
}
