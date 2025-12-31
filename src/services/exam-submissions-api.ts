import { httpClient } from "@/config/http-client";
import { ApiResponse } from "./exams-api";

export interface ExamSubmission {
  instanceId: string;           // Exam instance ID
  learnerName: string;          // Full name of learner
  learnerId: string;            // Learner user ID
  courseName: string;           // Course title
  courseId: string;             // Course ID
  assessmentType: string;         // "Practicum", "Proctored", etc.
  submittedAt: string;           // Submission timestamp (ISO string)
  grade: string | null;          // Score/percentage or null if not graded
  status: "Graded" | "Pending"; // Submission status
  attemptNumber: number;         // Attempt number (1, 2, 3, etc.)
  examId: string;               // Exam ID
  examTitle: string;            // Exam title
}

export interface ExamSubmissionsListResponse {
  items: ExamSubmission[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ExamSubmissionsQueryParams {
  page?: number;
  limit?: number;
  status?: "Graded" | "Pending";
  examCategory?: string; // "practicum", "proctored", etc.
  search?: string; // Search by learner name or course name
}

// Practicum Submission Detail Types
export interface PracticumSubmissionDetail {
  instanceId: string;
  learner: {
    userId: string;
    fullName: string;
    email: string;
  };
  exam: {
    examId: string;
    title: string;
    duration: number;        // Duration in minutes
    passingScore: number;   // Passing score percentage
    maxAttempts: number;     // Maximum attempts (-1 for unlimited)
    examScore: number;       // Total exam score (max marks)
  };
  submission: {
    attemptNumber: number;
    submittedAt: string;
    gradedAt: string | null;
    score: number | null;
    percentage: number | null;
    passed: boolean | null;
    status: string;
    answers: any;            // User's answers (JSON object)
    grading: any;            // Grading details (JSON object)
    feedback: string | null;
  };
  questions: Array<{
    id: string;           // Question ID
    content: string;       // Question content (rich text)
    maxMarks: number;      // Maximum marks for this question
    awardedMarks: number | null;  // Marks awarded (null if not graded)
    order: number;         // Question order
    required: boolean;     // Whether question is required
    userAnswer: any;       // Learner's answer
    grading: any;          // Grading details for this question
  }>;
  rubric: {
    criteria: any;           // Rubric criteria (JSON object)
    totalPoints: number;     // Total points in rubric
  } | null;
  summary: {
    duration: number;       // Duration in minutes
    questionsCount: number; // Number of questions
    maxMarks: number;       // Maximum marks
    passingScore: number;   // Passing score percentage
    maxAttempts: string;    // "Unlimited" or number as string
  };
}

// Grading Request Types
export interface QuestionGrade {
  questionId: string;        // Question ID (from exam.problem.questions[].id)
  awardedMarks: number;       // Marks awarded (0 to maxMarks)
  feedback?: string;          // Optional feedback for this question
}

export interface GradeSubmissionRequest {
  questionGrades: QuestionGrade[];
  overallFeedback?: string;       // Optional overall feedback
}

export interface GradeSubmissionResponse {
  instanceId: string;
  score: number;              // Total score calculated from question marks
  percentage: number;         // Percentage calculated (score / maxMarks * 100)
  passed: boolean;            // Whether percentage >= passingScore
  status: "Graded";          // Always "Graded" after successful grading
  gradedAt: string;            // Grading timestamp
  feedback: string | null;   // Overall feedback
}

export class ExamSubmissionsApiService {
  static async getSubmissions(
    params: ExamSubmissionsQueryParams = {}
  ): Promise<ApiResponse<ExamSubmissionsListResponse>> {
    const queryParams = new URLSearchParams();

    // Add query parameters
    if (params.page) queryParams.append('page', params.page.toString());
    if (params.limit) queryParams.append('limit', params.limit.toString());
    if (params.status) queryParams.append('status', params.status);
    if (params.examCategory) queryParams.append('examCategory', params.examCategory);
    if (params.search) queryParams.append('search', params.search);

    const url = `/exams/submissions${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;

    const response = await httpClient.get(url);
    return response.data;
  }

  /**
   * Get detailed information about a specific practicum exam submission
   * GET /exams/submissions/practicum/:instanceId
   */
  static async getPracticumSubmissionDetail(
    instanceId: string
  ): Promise<ApiResponse<PracticumSubmissionDetail>> {
    const response = await httpClient.get(`/exams/submissions/practicum/${instanceId}`);
    return response.data;
  }

  /**
   * Grade a submission by entering marks for each question
   * PATCH /exams/submissions/:instanceId/grade
   */
  static async gradeSubmission(
    instanceId: string,
    request: GradeSubmissionRequest
  ): Promise<ApiResponse<GradeSubmissionResponse>> {
    const response = await httpClient.patch(`/exams/submissions/${instanceId}/grade`, request);
    return response.data;
  }
}

