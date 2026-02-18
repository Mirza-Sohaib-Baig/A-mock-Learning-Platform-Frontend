/**
 * Types for Instructor Dashboard API
 */

export interface InstructorDashboardEvent {
  id: string;
  title: string;
  description: string | null;
  type: 'coach' | 'webinar' | 'group_coaching';
  startTime: string; // ISO 8601 format
  endTime: string; // ISO 8601 format
  status: 'published' | 'scheduled' | 'completed' | 'cancelled';
  format: 'online' | 'in_person' | 'hybrid';
  visibility: 'public' | 'org' | 'private';
  meetingLink: string | null;
  imageUrl: string | null;
}

export interface InstructorDashboardCourse {
  courseId: string;
  title: string | null;
  description: string | null;
  /** Course cover image URL (from API) */
  imageUrl?: string | null;
  /** Duration in hours (from API) */
  duration?: number;
  /** Number of lessons (from API) */
  lessonsCount?: number;
  /** Number of modules (from API) */
  modulesCount?: number;
}

export interface InstructorDashboardData {
  totalStudentsTaught: {
    total: number;
  };
  totalAssignedCourses: {
    total: number;
    courses: InstructorDashboardCourse[];
  };
  activeLearners: {
    total: number;
  };
  assignedEvents: {
    total: number;
    events: InstructorDashboardEvent[];
  };
}

export interface InstructorDashboardResponse {
  data?: InstructorDashboardData;
  totalStudentsTaught?: {
    total: number;
  };
  totalAssignedCourses?: {
    total: number;
    courses?: InstructorDashboardCourse[];
  };
  activeLearners?: {
    total: number;
  };
  assignedEvents?: {
    total: number;
    events: InstructorDashboardEvent[];
  };
}

