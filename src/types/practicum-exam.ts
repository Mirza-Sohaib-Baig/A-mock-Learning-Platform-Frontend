export interface PracticumExam {
  examId: string;
  title: string;
  courseId: string;
  duration: number;
  examType: "practicum" | "proctored" | "practice_assignment";
  examCategory: "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework";
  examScore: number;
  passingScore: number;
  examDate: string;
  maxAttempts: number;
  instructions?: string;
  description?: string;
  status: "draft" | "published" | "scheduled" | "archived";
  publishedAt?: string;
  scheduledFor?: string;
  isActive: boolean;
  instructorId: string;
  problem?: PracticumProblem;
  rubric?: PracticumRubric;
  createdAt: string;
  updatedAt: string;
}

export interface PracticumProblem {
  problemId: string;
  examId: string;
  questions?: AssessmentQuestionDto[];
  // Legacy fields (for backward compatibility)
  title?: string;
  description?: string;
  functionalRequirements?: string[];
  inputFormat?: string;
  outputFormat?: string;
  testCases?: TestCase[];
  createdAt: string;
  updatedAt: string;
}

export interface TestCase {
  input: string;
  expectedOutput: string;
}

export interface PracticumRubric {
  rubricId: string;
  examId: string;
  criteria?: RubricCriterionDto[] | Record<string, {
    maxPoints: number;
    criteria: string;
  }>;
  // Legacy fields (for backward compatibility)
  title?: string;
  totalPoints?: number;
  instructions?: string;
  createdAt: string;
  updatedAt: string;
}

export type ExamCategory = "practicum" | "proctored" | "practice_assignment" | "pre_assessment" | "post_assessment";
export type ExamSubtype = "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework";

export interface CreatePracticumExamRequest {
  title: string;
  courseId: string;
  duration: number;
  examCategory: "practicum"; // Category is always practicum for practicum exams
  examSubtype: ExamSubtype; // Required subtype
  examScore: number;
  passingScore: number;
  examDate: string;
  maxAttempts: number;
  instructions?: string;
  description?: string;
}

export interface UpdateExamDetailsRequest {
  title?: string;
  courseId?: string;
  duration?: number;
  examCategory?: ExamCategory;
  examSubtype?: ExamSubtype | null;
  examScore?: number;
  passingScore?: number;
  examDate?: string;
  maxAttempts?: number;
  instructions?: string;
  description?: string;
}

export interface AssessmentQuestionDto {
  id?: string;
  content: string;
  required: boolean;
  order?: number;
  marks?: number;
}

export interface UpdateProblemRequest {
  questions: AssessmentQuestionDto[];
}

export interface RubricCriterionDto {
  id?: string;
  content: string;
  order?: number;
}

export interface UpdateRubricRequest {
  criteria: RubricCriterionDto[];
}

export interface ExamPreview {
  examId: string;
  summary: {
    duration: number;
    problems: number;
    maxMarks: number;
    passingScore: number;
    attempts: string;
  };
  problemDetails: {
    title: string;
    description: string;
    functionalRequirements: string[];
  };
  validation: {
    hasProblem: boolean;
    hasRubric: boolean;
    isComplete: boolean;
    missingFields: string[];
  };
}

export interface PublishExamRequest {
  status: "published";
  isActive: boolean;
}

export interface PublishExamResponse {
  examId: string;
  title: string;
  status: "published";
  publishedAt: string;
  isActive: boolean;
}

// Student-facing types
export interface PracticumInstance {
  instanceId: string;
  examId: string;
  userId: string;
  attemptNumber: number;
  status: "started" | "in_progress" | "submitted" | "graded" | "timed_out" | "abandoned";
  startedAt: string;
  submittedAt?: string;
  gradedAt?: string;
  solution?: string;
  language?: string;
  score?: number;
  percentage?: number;
  passed?: boolean;
  rubricScores?: Record<string, number>;
  feedback?: string;
  timeSpent?: number;
  gradedBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StartPracticumExamResponse {
  instanceId: string;
  examId: string;
  problem: {
    title: string;
    description: string;
    functionalRequirements: string[];
    inputFormat: string;
    outputFormat: string;
  };
  duration: number;
  startedAt: string;
}

export interface SubmitPracticumSolutionRequest {
  solution: string;
  language: string;
  timeSpent: number;
}

export interface GradePracticumInstanceRequest {
  scores: Record<string, number>;
  totalScore: number;
  feedback: string;
  gradedBy: string;
} 