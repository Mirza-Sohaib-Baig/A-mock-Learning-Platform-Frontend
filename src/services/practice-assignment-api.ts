import { httpClient } from "@/config/http-client";

export type ExamCategory = "practicum" | "proctored" | "practice_assignment" | "pre_assessment" | "post_assessment";
export type ExamSubtype = "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework";

export interface CreatePracticeAssignmentRequest {
  title: string;
  description?: string;
  examCategory: "practice_assignment"; // Category is always practice_assignment
  examSubtype: ExamSubtype; // Required subtype
  courseId: string;
  duration: number;
  examDate?: string;
  maxAttempts?: number;
  passingScore?: number;
  instructions?: string;
  examScore?: number;
}

export interface UpdatePracticeAssignmentDetailsRequest {
  title?: string;
  description?: string;
  examCategory?: ExamCategory;
  examSubtype?: ExamSubtype | null;
  courseId?: string;
  duration?: number;
  examDate?: string;
  maxAttempts?: number;
  passingScore?: number;
  instructions?: string;
  examScore?: number;
}

export interface PracticeAssignment {
  examId: string;
  title: string;
  description: string;
  examCategory: ExamCategory;
  examSubtype: ExamSubtype | null;
  courseId: string;
  duration: number;
  examDate: string;
  maxAttempts: number;
  passingScore: number;
  instructions: string;
  status: string;
  isActive: boolean;
  instructorId: string;
  createdAt: string;
  updatedAt: string;
}

export interface QuestionLibrary {
  questionId: string;
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "essay" | "short_answer" | "fill_in_the_blank" | "numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  points: number;
  options?: { [key: string]: string };
  correctAnswer: { answer: string | string[]; explanation?: string };
  explanation?: string;
  isRequired: boolean;
  isActive: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Question {
  questionId: string;
  examId: string;
  questionLibraryId: string;
  order: number;
  points: number;
  questionLibrary: QuestionLibrary;
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface CreateQuestionRequest {
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "essay" | "short_answer" | "fill_in_the_blank" | "numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  order: number;
  options?: { [key: string]: string };
  correctAnswer: { answer: string | string[]; explanation?: string };
  explanation?: string;
  isRequired: boolean;
}

export interface UpdateQuestionRequest {
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "essay" | "short_answer" | "fill_in_the_blank" | "numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  order: number;
  options?: { [key: string]: string };
  correctAnswer: { answer: string | string[]; explanation?: string };
  explanation?: string;
  isRequired: boolean;
}

export interface PracticeAssignmentPreview {
  examId: string;
  summary: {
    duration: number;
    questions: number;
    maxMarks: number;
    passingScore: number;
    attempts: string;
  };
  validation: {
    hasQuestions: boolean;
    allQuestionsHaveDifficulty: boolean;
    isComplete: boolean;
    missingFields: string[];
  };
}

export class PracticeAssignmentApiService {
  // Create practice assignment (using proctored endpoint)
  static async createPracticeAssignment(data: CreatePracticeAssignmentRequest): Promise<{ data: { examId: string } }> {
    const response = await httpClient.post("/exams/proctored", data);
    return response.data;
  }

  // Get practice assignment details (using proctored endpoint)
  static async getPracticeAssignment(examId: string): Promise<{ data: PracticeAssignment }> {
    const response = await httpClient.get(`/exams/proctored/${examId}`);
    return response.data;
  }

  // Update practice assignment details (using proctored endpoint)
  static async updatePracticeAssignmentDetails(examId: string, data: UpdatePracticeAssignmentDetailsRequest): Promise<{ data: PracticeAssignment }> {
    const response = await httpClient.patch(`/exams/proctored/${examId}/details`, data);
    return response.data;
  }

  // Get questions for exam (using same endpoint as proctored)
  static async getQuestions(examId: string): Promise<{ data: Question[] }> {
    const response = await httpClient.get(`/exams/${examId}/questions`);
    return response.data;
  }

  // Create question (using same endpoint as proctored)
  static async createQuestion(examId: string, data: CreateQuestionRequest): Promise<{ data: Question }> {
    const response = await httpClient.post(`/exams/${examId}/questions`, data);
    return response.data;
  }

  // Update question (using same endpoint as proctored)
  static async updateQuestion(questionId: string, data: UpdateQuestionRequest): Promise<{ data: Question }> {
    const response = await httpClient.patch(`/exams/questions/${questionId}`, data);
    return response.data;
  }

  // Delete question (using same endpoint as proctored)
  static async deleteQuestion(questionId: string): Promise<{ data: { message: string } }> {
    const response = await httpClient.delete(`/exams/questions/${questionId}`);
    return response.data;
  }

  // Get question categories (using same endpoint as proctored)
  static async getQuestionCategories(): Promise<{ data: Array<{ key: string; value: string; label: string }> }> {
    const response = await httpClient.get(`/exams/categories-test`);
    return { data: response.data.data.categories };
  }

  // Get practice assignment preview (using proctored endpoint)
  static async getPracticeAssignmentPreview(examId: string): Promise<{ data: PracticeAssignmentPreview }> {
    const response = await httpClient.get(`/exams/proctored/${examId}/preview`);
    return response.data;
  }

  // Publish practice assignment (using proctored endpoint)
  static async publishPracticeAssignment(examId: string, data: { status: string; isActive: boolean }): Promise<{ data: PracticeAssignment }> {
    const response = await httpClient.post(`/exams/proctored/${examId}/publish`, data);
    return response.data;
  }
} 