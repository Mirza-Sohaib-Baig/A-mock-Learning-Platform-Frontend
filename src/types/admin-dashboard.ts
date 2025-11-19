// Admin Dashboard Types - Updated to match new v2 API response structure

// Key Metrics from new API
export interface KeyMetrics {
  totalUsers: number;
  totalCourses: number;
  topCompletionCategory: {
    courseName: string;
    completionPercentage: number;
  };
  mostEnrolledCourse: {
    courseName: string;
    enrollmentCount: number;
  };
  topCompletedCourse: {
    courseName: string;
    completedUsers: number;
    totalEnrolledUsers: number;
    completionRatio: number;
  };
}

// Course Popularity from new API
export interface CoursePopularityItem {
  courseName: string;
  learnersEnrolled: number;
}

export interface CoursePopularityData {
  courses: CoursePopularityItem[];
  filterPeriod: string;
}

// Recent Courses from new API
export interface RecentCourse {
  courseName: string;
  enrolledLearners: number;
  createdAt: string;
  status: string;
}

export interface RecentCoursesData {
  courses: RecentCourse[];
}

// Popular Courses from new API
export interface PopularCourse {
  courseName: string;
  learnersEnrolled: number;
}

export interface PopularCoursesData {
  courses: PopularCourse[];
}

// Main Dashboard Data from new API
export interface AdminDashboardData {
  keyMetrics: KeyMetrics;
  coursePopularity: CoursePopularityData;
  recentCourses: RecentCoursesData;
  popularCourses: PopularCoursesData;
}

// API Response wrappers
export interface AdminDashboardResponse {
  code: number;
  status: string;
  message: string;
  data: AdminDashboardData;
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
