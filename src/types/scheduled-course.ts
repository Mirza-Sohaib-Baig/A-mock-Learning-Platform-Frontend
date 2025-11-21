export interface ScheduledCourse {
  scheduledCourseId: string;
  courseId?: string;
  courseName: string;
  instructorId: string;
  instructorName?: string;
  instructor?: {
    userId: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
  startDate: string;
  endDate: string;
  recurrence: "weekly" | "bi-weekly" | "custom";
  customRecurrenceConfig?: {
    interval: number;
    pattern: string;
  };
  daySchedules: {
    [key: string]: {
      startTime: string;
      endTime: string;
    };
  };
  registrationStartDate?: string;
  registrationEndDate?: string;
  totalCourseDurationWeeks?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  lastModifiedBy?: string;
  sessions?: CourseSession[];
}

export interface CourseSession {
  sessionId: string;
  scheduledCourseId: string;
  sessionDate: string;
  startTime: string;
  endTime: string;
  instructorId: string;
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
  meetingLink?: string;
  meetingId?: string;
  passcode?: string;
  notes?: string;
  metadata?: any;
  createdAt: string;
  updatedAt: string;
}

export interface CreateScheduledCourseRequest {
  courseId?: string; // Optional - associates schedule with existing course
  courseName: string;
  instructorId: string;
  startDate: string;
  endDate: string;
  recurrence: "weekly" | "bi-weekly" | "custom";
  daySchedules: {
    [key: string]: {
      startTime: string;
      endTime: string;
    };
  };
  registrationStartDate?: string;
  registrationEndDate?: string;
  totalCourseDurationWeeks?: number;
  customRecurrenceConfig?: {
    interval: number;
    pattern: string;
  };
}

export interface UpdateScheduledCourseRequest
  extends Partial<CreateScheduledCourseRequest> {
  scheduledCourseId: string;
}

export interface DaySchedule {
  startTime: string;
  endTime: string;
}

export interface DaySchedules {
  monday?: DaySchedule;
  tuesday?: DaySchedule;
  wednesday?: DaySchedule;
  thursday?: DaySchedule;
  friday?: DaySchedule;
  saturday?: DaySchedule;
  sunday?: DaySchedule;
}

export interface ScheduledCourseFormData {
  courseName: string;
  instructor: string;
  startDate: string;
  endDate: string;
  recurrence: "weekly" | "bi-weekly" | "custom";
  daySchedules: DaySchedules;
  registrationStartDate?: string;
  registrationEndDate?: string;
  totalCourseDurationWeeks?: number;
  customInterval?: number;
  weeklyDurationStartDate?: string;
  weeklyDurationEndDate?: string;
  weeklyStartTime?: string;
  weeklyEndTime?: string;
  biWeeklySelectedDays?: string[];
  biWeeklyStartTime?: string;
  biWeeklyEndTime?: string;
}

export const DAYS_OF_WEEK = [
  { key: "monday", label: "Monday", short: "Mon" },
  { key: "tuesday", label: "Tuesday", short: "Tue" },
  { key: "wednesday", label: "Wednesday", short: "Wed" },
  { key: "thursday", label: "Thursday", short: "Thu" },
  { key: "friday", label: "Friday", short: "Fri" },
  { key: "saturday", label: "Saturday", short: "Sat" },
  { key: "sunday", label: "Sunday", short: "Sun" },
] as const;

export const RECURRENCE_OPTIONS = [
  { value: "weekly", label: "Weekly" },
  { value: "bi-weekly", label: "Bi-Weekly" },
  { value: "custom", label: "Custom" },
] as const;
