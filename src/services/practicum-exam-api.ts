import { httpClient } from "@/config/http-client";
import {
  PracticumExam,
  PracticumProblem,
  PracticumRubric,
  CreatePracticumExamRequest,
  UpdateExamDetailsRequest,
  UpdateProblemRequest,
  UpdateRubricRequest,
  ExamPreview,
  PublishExamRequest,
  PublishExamResponse,
  PracticumInstance,
  StartPracticumExamResponse,
  SubmitPracticumSolutionRequest,
  GradePracticumInstanceRequest,
} from "@/types/practicum-exam";

export class PracticumExamApiService {
  // Create a new practicum exam
  static async createExam(data: CreatePracticumExamRequest): Promise<PracticumExam> {
    const response = await httpClient.post("/exams/practicum", data);
    return response.data;
  }

  // Get practicum exam by ID (complete with all tabs data)
  static async getExamById(examId: string): Promise<PracticumExam> {
    const response = await httpClient.get(`/exams/practicum/${examId}`);
    // Handle wrapped response structure: { code, status, message, data: { ... } }
    if (response.data && typeof response.data === 'object' && 'data' in response.data) {
      return response.data.data;
    }
    return response.data;
  }

  // Get complete exam data for review tab
  static async getCompleteExam(examId: string): Promise<{
    examId: string;
    title: string;
    description: string;
    courseId: string;
    duration: number;
    examType: string;
    examScore: string;
    passingScore: string;
    examDate: string;
    maxAttempts: number;
    instructions: string;
    status: string;
    publishedAt: string | null;
    scheduledFor: string | null;
    isActive: boolean;
    instructorId: string;
    createdAt: string;
    updatedAt: string;
    problem: {
      title: string;
      description: string;
      functionalRequirements: string[];
      inputFormat: string;
      outputFormat: string;
      testCases: any[];
    } | null;
    rubric: {
      title: string;
      criteria: Record<string, { maxPoints: number; criteria: string }>;
      totalPoints: number;
      instructions: string;
    } | null;
    preview: {
      examId: string;
      summary: {
        duration: number;
        problems: number;
        maxMarks: number;
        passingScore: string;
        attempts: string;
      };
      problemDetails: any;
      validation: {
        hasProblem: boolean;
        hasRubric: boolean;
        isComplete: boolean;
        missingFields: string[];
      };
    };
    metadata: {
      isComplete: boolean;
      missingFields: string[];
      canPublish: boolean;
      lastUpdated: string;
    };
  }> {
    const response = await httpClient.get(`/exams/practicum/${examId}/complete`);
    return response.data.data; // Access the nested data property
  }

  // Update exam details (Tab 1)
  static async updateExamDetails(examId: string, data: UpdateExamDetailsRequest): Promise<PracticumExam> {
    const response = await httpClient.patch(`/exams/practicum/${examId}/details`, data);
    return response.data;
  }

  // Update problem definition (Tab 2)
  static async updateProblem(examId: string, data: UpdateProblemRequest): Promise<PracticumProblem> {
    const response = await httpClient.patch(`/exams/practicum/${examId}/problem`, data);
    return response.data;
  }

  // Update rubric (Tab 3)
  static async updateRubric(examId: string, data: UpdateRubricRequest): Promise<PracticumRubric> {
    const response = await httpClient.patch(`/exams/practicum/${examId}/rubric`, data);
    return response.data;
  }

  // Get exam preview (Tab 4)
  static async getExamPreview(examId: string): Promise<ExamPreview> {
    const response = await httpClient.get(`/exams/practicum/${examId}/preview`);
    return response.data;
  }

  // Publish exam (Tab 4)
  static async publishExam(examId: string, data: PublishExamRequest): Promise<PublishExamResponse> {
    const response = await httpClient.post(`/exams/practicum/${examId}/publish`, data);
    return response.data;
  }

  // Student-facing APIs
  static async getAvailableExams(params?: {
    page?: number;
    limit?: number;
    courseId?: string;
  }): Promise<{ items: PracticumExam[]; total: number; page: number; limit: number }> {
    const response = await httpClient.get("/exams/practicum/available", { params });
    return response.data;
  }

  static async startExam(examId: string): Promise<StartPracticumExamResponse> {
    const response = await httpClient.post(`/exams/practicum/${examId}/start`);
    return response.data;
  }

  static async submitSolution(instanceId: string, data: SubmitPracticumSolutionRequest): Promise<PracticumInstance> {
    const response = await httpClient.post(`/exams/practicum/instances/${instanceId}/submit`, data);
    return response.data;
  }

  static async getMyInstances(): Promise<PracticumInstance[]> {
    const response = await httpClient.get("/exams/practicum/instances/my");
    return response.data;
  }

  // Grading APIs
  static async gradeInstance(instanceId: string, data: GradePracticumInstanceRequest): Promise<PracticumInstance> {
    const response = await httpClient.post(`/exams/practicum/instances/${instanceId}/grade`, data);
    return response.data;
  }

  static async getExamAnalytics(examId: string): Promise<{
    examId: string;
    title: string;
    totalAttempts: number;
    completedAttempts: number;
    gradedAttempts: number;
    averageScore: number;
    passRate: number;
    status: string;
    rubricBreakdown: Record<string, { averageScore: number; maxPoints: number }>;
  }> {
    const response = await httpClient.get(`/exams/practicum/${examId}/analytics`);
    return response.data;
  }
} 