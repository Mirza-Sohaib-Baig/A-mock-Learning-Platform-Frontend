// API Response Types (matching the new backend structure)
export type ExamCategory = "practicum" | "proctored" | "practice_assignment" | "pre_assessment" | "post_assessment";
export type ExamSubtype = "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework";

export interface ExamApiResponse {
  examId: string;
  title: string;
  description: string;
  examCategory: ExamCategory;
  examSubtype: ExamSubtype | null; // null for pre_assessment and post_assessment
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
  instructions?: string;
  canGeneratePostAssessment?: boolean; // true if NO Post-Assessment exists for this course (only for Pre-Assessments)
  questionCount?: number; // number of questions in the assessment
}

// Frontend Exam interface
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
  examCategory: ExamCategory;
  examSubtype: ExamSubtype | null;
  canGeneratePostAssessment?: boolean; // true if NO Post-Assessment exists for this course (only for Pre-Assessments)
  studentsTaken?: number;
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
export function convertApiExamToFrontend(apiExam: any): Exam {
  // Use new structure: examCategory and examSubtype
  const examCategory: ExamCategory = apiExam.examCategory || 
    (apiExam.course?.code === 'POST_ASSESSMENT' ? 'post_assessment' : 
     apiExam.course?.code === 'PRE_ASSESSMENT' ? 'pre_assessment' : 
     'practicum'); // Default fallback
  
  const examSubtype: ExamSubtype | null = apiExam.examSubtype || null;

  // Map category to frontend type for backward compatibility
  const type = mapCategoryToFrontendType(examCategory);

  return {
    id: apiExam.id || apiExam.examId,
    title: apiExam.title,
    course: {
      id: apiExam.course?.id || apiExam.courseId,
      name: apiExam.course?.name || apiExam.description,
      code: apiExam.course?.code || apiExam.course?.title || "UNKNOWN",
    },
    instructor: {
      id: apiExam.instructor?.id || apiExam.instructorId,
      name: apiExam.instructor?.name || "Instructor",
    },
    totalMarks: apiExam.totalMarks || apiExam.examScore,
    passingMarks: typeof apiExam.passingMarks === 'string' ? parseFloat(apiExam.passingMarks) : apiExam.passingMarks || apiExam.passingScore,
    questions: apiExam.questions || apiExam.questionCount || 0,
    type: type,
    duration: apiExam.duration,
    scheduledAt: new Date(apiExam.scheduledAt || apiExam.examDate),
    submissions: apiExam.submissions || {
      submitted: 0,
      total: 0,
    },
    status: apiExam.status ? mapStatusToFrontend(apiExam.status) : 'Draft',
    createdAt: new Date(apiExam.createdAt),
    updatedAt: new Date(apiExam.updatedAt),
    examCategory: examCategory,
    examSubtype: examSubtype,
    canGeneratePostAssessment: apiExam.canGeneratePostAssessment || false,
    studentsTaken: apiExam.studentsTaken || 0,
  };
}

function mapCategoryToFrontendType(category: ExamCategory): Exam['type'] {
  switch (category) {
    case 'practicum':
      return 'Practical';
    case 'proctored':
      return 'Written';
    case 'practice_assignment':
      return 'Mixed';
    case 'pre_assessment':
    case 'post_assessment':
      return 'Written'; // Assessments are typically written
    default:
      return 'Written';
  }
}

// Helper function to get API exam category from frontend exam type (for backward compatibility)
export function getApiExamCategory(frontendType: Exam['type']): ExamCategory {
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

// Helper function to get API exam type string from frontend exam type (for routing)
export function getApiExamType(frontendType: Exam['type']): string {
  switch (frontendType) {
    case 'Practical':
      return 'practicum';
    case 'Written':
    case 'MCQ':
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
  const examCategory: ExamCategory = apiExam.examCategory as ExamCategory || 'practicum';
  const examSubtype: ExamSubtype | null = (apiExam as any).examSubtype as ExamSubtype | null || null;
  
  return {
    id: apiExam.examId,
    title: apiExam.title,
    course: {
      id: apiExam.courseId,
      name: apiExam.description, // Using description as course name for now
      code: apiExam.courseId, // Use courseId as code
    },
    instructor: {
      id: apiExam.instructorId,
      name: "Instructor", // This would need to be fetched separately
    },
    totalMarks: parseInt(apiExam.passingScore) || 0, // Convert string to number
    passingMarks: parseInt(apiExam.passingScore) || 0,
    questions: 0, // Not provided in API response
    type: mapCategoryToFrontendType(examCategory),
    duration: apiExam.duration,
    scheduledAt: new Date(apiExam.examDate),
    submissions: {
      submitted: 0, // Not provided in API response
      total: 0, // Not provided in API response
    },
    status: mapStatusToFrontend(apiExam.status as ExamApiResponse['status']),
    createdAt: new Date(apiExam.createdAt),
    updatedAt: new Date(apiExam.updatedAt),
    examCategory: examCategory,
    examSubtype: examSubtype,
    canGeneratePostAssessment: (apiExam as any).canGeneratePostAssessment || false,
  };
}

export interface ExamSummary {
  duration: number;
  totalQuestions: number;
  totalExamScore: number;
  passingScore: number;
  maxAttempts: number;
}
