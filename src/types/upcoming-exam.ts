export interface UpcomingExam {
  bookingId: string;
  status: "booked" | "cancelled" | "completed" | "no_show";
  bookingDate: string;
  // Top-level computed fields (provided by backend)
  questionCount: number;
  canStart: boolean;
  canCancel: boolean;
  canReschedule: boolean;
  daysUntilExam: number;
  requiresOnlinePresence: boolean;
  course: {
    courseId: string;
    title: string;
    imageUrl?: string;
  };
  exam: {
    examId: string;
    title: string;
    description?: string;
    examType: "proctored" | "practice_assignment" | "practicum";
    examCategory:
      | "quiz"
      | "assignment"
      | "midterm"
      | "final"
      | "practical"
      | "project"
      | "homework";
    duration: number;
    maxAttempts: number;
    instructions?: string;
    passingScore: number;
  };
  timeslot: {
    timeslotId: string;
    date: string;
    startTime: string;
    endTime: string;
    status: "available" | "booked" | "full";
  } | null; // null for pre-assessments without timeslots
}
