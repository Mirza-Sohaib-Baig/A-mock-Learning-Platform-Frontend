// API Response Types (matching the backend)
export interface ExamApiResponse {
  examId: string;
  title: string;
  description: string;
  examType: "practicum" | "proctored" | "practice_assignment";
  examCategory: "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework";
  duration: number; // in minutes
  examScore: number; // total marks
  passingScore: number;
  examDate: string;
  maxAttempts: number;
  status: "draft" | "published" | "scheduled" | "archived";
  instructorId: string;
  courseId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// Frontend Exam interface (for backward compatibility)
export interface Exam {
  id: string;
  title: string;
  course: {
    id: string;
    name: string;
    code: string;
  };
  instructor: {
    id: string;
    name: string;
  };
  totalMarks: number;
  passingMarks: number;
  questions: number;
  type: 'Written' | 'MCQ' | 'Practical' | 'Mixed';
  duration: number; // in minutes
  scheduledAt: Date;
  submissions: {
    submitted: number;
    total: number;
  };
  status: 'Draft' | 'Published' | 'Active' | 'Completed' | 'Cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface ExamFormData {
  title: string;
  courseId: string;
  instructorId: string;
  totalMarks: number;
  passingMarks: number;
  questions: number;
  type: Exam['type'];
  duration: number;
  scheduledAt: Date;
}

// Helper function to convert API response to frontend format
export function convertApiExamToFrontend(apiExam: ExamApiResponse): Exam {
  return {
    id: apiExam.examId,
    title: apiExam.title,
    course: {
      id: apiExam.courseId,
      name: apiExam.description, // Using description as course name for now
      code: apiExam.examCategory.toUpperCase(), // Using examCategory as course code
    },
    instructor: {
      id: apiExam.instructorId,
      name: "Instructor", // This would need to be fetched separately
    },
    totalMarks: apiExam.examScore,
    passingMarks: apiExam.passingScore,
    questions: 0, // Not provided in API response
    type: mapExamTypeToFrontend(apiExam.examType),
    duration: apiExam.duration,
    scheduledAt: new Date(apiExam.examDate),
    submissions: {
      submitted: 0, // Not provided in API response
      total: 0, // Not provided in API response
    },
    status: mapStatusToFrontend(apiExam.status),
    createdAt: new Date(apiExam.createdAt),
    updatedAt: new Date(apiExam.updatedAt),
  };
}

function mapExamTypeToFrontend(examType: ExamApiResponse['examType']): Exam['type'] {
  switch (examType) {
    case 'practicum':
      return 'Practical';
    case 'proctored':
      return 'Written';
    case 'practice_assignment':
      return 'Mixed';
    default:
      return 'Written';
  }
}

// Helper function to get API exam type from frontend exam type
export function getApiExamType(frontendType: Exam['type']): ExamApiResponse['examType'] {
  switch (frontendType) {
    case 'Practical':
      return 'practicum';
    case 'Written':
      return 'proctored';
    case 'Mixed':
      return 'practice_assignment';
    default:
      return 'practicum';
  }
}

function mapStatusToFrontend(status: ExamApiResponse['status']): Exam['status'] {
  switch (status) {
    case 'draft':
      return 'Draft';
    case 'published':
      return 'Published';
    case 'scheduled':
      return 'Active';
    case 'archived':
      return 'Completed';
    default:
      return 'Draft';
  }
}

// Interface for exams with timeslots (from the new API)
export interface ExamWithTimeslotsApiResponse {
  examId: string;
  title: string;
  description: string;
  examType: string;
  examCategory: string;
  maxAttempts: number;
  courseId: string;
  passingScore: string;
  duration: number;
  examDate: string;
  instructions: string;
  status: string;
  publishedAt: string;
  scheduledFor: string | null;
  isActive: boolean;
  createdBy: string;
  instructorId: string;
  createdAt: string;
  updatedAt: string;
  validTimeslots: Array<{
    timeslotId: string;
    startTime: string;
    endTime: string;
    availableSeats: number;
    totalSeats: number;
  }>;
  totalTimeslots: number;
  availableTimeslots: number;
}

// Helper function to convert ExamWithTimeslots API response to frontend format
export function convertExamWithTimeslotsToFrontend(apiExam: ExamWithTimeslotsApiResponse): Exam {
  return {
    id: apiExam.examId,
    title: apiExam.title,
    course: {
      id: apiExam.courseId,
      name: apiExam.description, // Using description as course name for now
      code: apiExam.examCategory.toUpperCase(), // Using examCategory as course code
    },
    instructor: {
      id: apiExam.instructorId,
      name: "Instructor", // This would need to be fetched separately
    },
    totalMarks: parseInt(apiExam.passingScore) || 0, // Convert string to number
    passingMarks: parseInt(apiExam.passingScore) || 0,
    questions: 0, // Not provided in API response
    type: mapExamTypeToFrontend(apiExam.examType as ExamApiResponse['examType']),
    duration: apiExam.duration,
    scheduledAt: new Date(apiExam.examDate),
    submissions: {
      submitted: 0, // Not provided in API response
      total: 0, // Not provided in API response
    },
    status: mapStatusToFrontend(apiExam.status as ExamApiResponse['status']),
    createdAt: new Date(apiExam.createdAt),
    updatedAt: new Date(apiExam.updatedAt),
  };
}

export interface ExamSummary {
  duration: number;
  totalQuestions: number;
  totalExamScore: number;
  passingScore: number;
  maxAttempts: number;
}
