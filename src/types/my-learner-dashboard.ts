/**
 * Types for Instructor My Learner Dashboard API
 * GET /instructor/my-learner
 * @see INSTRUCTOR_MY_LEARNER_API_DOCUMENTATION.md
 */

export type DateRangeOption = "all" | "last7Days" | "currentMonth" | "custom";

export type PerformanceVsClass = "above" | "at" | "below" | "no_data";

export interface MyLearnerDashboardFilters {
  courseId?: string | null;
  dateRange: DateRangeOption;
  startDate?: string;
  endDate?: string;
}

/** Single quiz result in assessmentScores.quizzes. Doc: timeSpentHours (hours; 0.0 when null). */
export interface MyLearnerQuizItem {
  score: number;
  completedAt: string;
  lastAccessed: string;
  /** Time spent in hours (API: timeSpentHours; can be decimal, e.g. up to 4 places) */
  timeSpentHours: number;
  lessonSlug: string;
  courseId: string;
}

/** Single assignment result in assessmentScores.assignments. Doc: timeSpentHours (hours; 0.0 when null). */
export interface MyLearnerAssignmentItem {
  score: number;
  completedAt: string;
  lastAccessed: string;
  /** Time spent in hours (API: timeSpentHours; can be decimal, e.g. up to 4 places) */
  timeSpentHours: number;
  lessonSlug: string;
  courseId: string;
}

/** Enrolled course item (same as learner dashboard enrolled-courses) */
export interface MyLearnerEnrolledCourse {
  courseId: string;
  title: string;
  imageUrl?: string | null;
  progressPercentage: number;
  enrollmentDate: string;
  status: string;
  instructorName?: string;
  level?: string;
  duration?: number;
  modulesCount?: number;
  lessonsCount?: number;
}

export interface MyLearnerDashboardResponse {
  userId: string;
  dateRange?: {
    start: string;
    end: string;
  };
  courseIdFilter: string | null;
  /** Assignment counts from API */
  assignmentsPending?: number;
  assignmentsSubmitted?: number;
  assignmentsGraded?: number;
  attendanceRate: {
    totalScheduledSessions: number;
    attendedSessions: number;
    attendanceRatePercentage: number;
  };
  assessmentScores: {
    averageQuizScore: number | null;
    averageAssignmentScore: number | null;
    classAverageQuizScore: number | null;
    classAverageAssignmentScore: number | null;
    quizPerformanceVsClass: PerformanceVsClass;
    assignmentPerformanceVsClass: PerformanceVsClass;
    quizzes?: MyLearnerQuizItem[];
    assignments?: MyLearnerAssignmentItem[];
  };
  activityTracking: {
    activeHours: number;
    byCourse?: Array<{
      courseId: string;
      courseTitle: string;
      hours: number;
    }>;
  };
  enrolledCourses?: MyLearnerEnrolledCourse[];
}
