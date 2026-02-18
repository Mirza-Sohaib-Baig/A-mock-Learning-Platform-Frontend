import { httpClient } from "@/config/http-client";

// Types for Learner Dashboard API
export interface ResumeCourse {
  courseId: string;
  title: string;
  category: string;
  imageUrl?: string;
  progress?: number;
  lastAccessedAt?: string;
}

export interface DashboardOverview {
  totalCourses: number;
  completedCourses: number;
  inProgressCourses: number;
  totalHours: number;
  certificatesEarned: number;
}

export interface ActivityHoursData {
  date: string;
  hours: number;
  courseName?: string;
}

export interface ActivityHoursResponse {
  data: ActivityHoursData[];
  totalHours: number;
  averageDailyHours: number;
}

export interface ActivityHoursFilter {
  filterBy?: 'week' | 'month' | 'year';
  startDate?: string;
  endDate?: string;
  year?: number;
  month?: number;
}

export interface EnrolledCourse {
  courseId: string;
  title: string;
  instructor?: string;
  instructorName?: string;
  progress?: number;
  progressPercentage?: number;
  imageUrl?: string;
  category?: string;
  enrolledAt: string;
  lastAccessedAt?: string;
  level?: string;
  /** Duration in hours (dynamic from API) */
  duration?: number;
  /** Number of lessons from API */
  lessonsCount?: number;
  /** Number of modules from API */
  modulesCount?: number;
  /** Enrollment/learning status from API (e.g. enrolled, completed) */
  status?: string;
}

export interface Assignment {
  assignmentId: string;
  title: string;
  courseId: string;
  courseName: string;
  dueDate: string;
  status: 'pending' | 'submitted' | 'graded' | 'overdue';
  grade?: number;
  maxGrade?: number;
  submittedAt?: string;
}

export interface AssignmentFilter {
  status?: 'pending' | 'submitted' | 'graded' | 'overdue';
  courseId?: string;
  startDate?: string;
  endDate?: string;
}

export interface Webinar {
  webinarId: string;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  instructor: string;
  registrationRequired: boolean;
  isRegistered?: boolean;
  meetingUrl?: string;
}

export interface WebinarFilter {
  upcoming?: boolean;
  registered?: boolean;
  startDate?: string;
  endDate?: string;
}

// Learner Dashboard Metrics (Top Cards) - GET /learner/dashboard/metrics
export interface TimeSpentBreakdown {
  totalHours: number;
  daily: number;
  weekly: number;
  monthly: number;
}

export interface RecentActivityTrendBucket {
  date: string;
  hours: number;
}

export interface RecentActivityTrend {
  range: string;
  data: RecentActivityTrendBucket[];
  totalHours: number;
}

export interface TimeSpentByCourseItem {
  courseId: string;
  courseTitle: string;
  hours: number;
  /** Enrollment/course status from API — e.g. "complete" / "completed" */
  status?: string;
}

export interface LearnerDashboardMetrics {
  ongoingEnrolledCourses: number;
  activeEnrolledCourses: number;
  certificatesEarned: number;
  completedCourses: number;
  recentActivityHours: number;
  recentActivityTrend?: RecentActivityTrend;
  timeSpentByCourse?: TimeSpentByCourseItem[];
  timeSpent: TimeSpentBreakdown;
}

export interface CompleteDashboard {
  resumeCourse: ResumeCourse | null;
  overview: DashboardOverview;
  activityHours: ActivityHoursData[];
  enrolledCourses: EnrolledCourse[];
  recentAssignments: Assignment[];
  upcomingWebinars: Webinar[];
}

// API Response wrapper
export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

// Learner Dashboard API Service
export const learnerDashboardApi = {
  // Get complete dashboard data
  getDashboard: async (): Promise<CompleteDashboard> => {
    try {
      const response = await httpClient.get<ApiResponse<CompleteDashboard>>('/learner/dashboard');
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching dashboard data:', error);
      throw error;
    }
  },

  // Get resume course
  getResumeCourse: async (): Promise<ResumeCourse | null> => {
    try {
      const response = await httpClient.get<ApiResponse<ResumeCourse>>('/learner/dashboard/resume-course');
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching resume course:', error);
      // Return null if no resume course found (404 is expected)
      if (error.response?.status === 404) {
        return null;
      }
      throw error;
    }
  },

  // Get overview statistics
  getOverview: async (): Promise<DashboardOverview> => {
    try {
      const response = await httpClient.get<ApiResponse<DashboardOverview>>('/learner/dashboard/overview');
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching dashboard overview:', error);
      throw error;
    }
  },

  // Get learner dashboard metrics (top cards)
  getMetrics: async (): Promise<LearnerDashboardMetrics> => {
    try {
      const response = await httpClient.get<ApiResponse<LearnerDashboardMetrics>>('/learner/dashboard/metrics');
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching learner dashboard metrics:', error);
      throw error;
    }
  },

  // Get activity hours data
  getActivityHours: async (params: ActivityHoursFilter = {}): Promise<ActivityHoursResponse> => {
    try {
      const response = await httpClient.get<ApiResponse<ActivityHoursResponse>>('/learner/dashboard/activity-hours', {
        params
      });
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching activity hours:', error);
      throw error;
    }
  },

  // Get enrolled courses
  getEnrolledCourses: async (): Promise<EnrolledCourse[]> => {
    try {
      const response = await httpClient.get<ApiResponse<EnrolledCourse[]>>('/learner/dashboard/enrolled-courses');
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching enrolled courses:', error);
      throw error;
    }
  },

  // Get assignments
  getAssignments: async (params: AssignmentFilter = {}): Promise<Assignment[]> => {
    try {
      const response = await httpClient.get<ApiResponse<Assignment[]>>('/learner/dashboard/assignments', {
        params
      });
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching assignments:', error);
      throw error;
    }
  },

  // Get webinars
  getWebinars: async (params: WebinarFilter = {}): Promise<Webinar[]> => {
    try {
      const response = await httpClient.get<ApiResponse<Webinar[]>>('/learner/dashboard/webinars', {
        params
      });
      return response.data.data;
    } catch (error: any) {
      console.error('Error fetching webinars:', error);
      throw error;
    }
  },
};