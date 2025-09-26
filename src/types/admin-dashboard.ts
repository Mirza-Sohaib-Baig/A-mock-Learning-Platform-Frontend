// Admin Dashboard Types - Updated to match actual API response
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

export interface PopularCourse {
  courseId: string;
  title: string;
  instructorName: string;
  enrollmentCount: number;
  createdAt: string;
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

export interface AdminDashboardData {
  userStats: UserStats;
  courseStats: CourseStats;
  examStats: ExamStats;
  resourceStats: ResourceStats;
  systemStats: SystemStats;
  recentActivity: RecentActivity;
  lastUpdated: string;
}

export interface AdminDashboardResponse {
  code: number;
  status: string;
  message: string;
  data: AdminDashboardData;
}
