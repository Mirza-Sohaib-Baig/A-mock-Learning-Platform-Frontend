import { httpClient } from "@/config/http-client";

// Types for Proctored Exam and Practice Assignment
export interface CreateProctoredExamRequest {
  title: string;
  description: string;
  examType: "proctored" | "practice_assignment";
  examCategory: "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework" | "pre_assessment" | "post_assessment";
  courseId: string;
  duration: number;
  examDate?: string; // Optional for assessments (backend sets default)
  maxAttempts?: number; // Optional for assessments (backend sets default)
  passingScore?: number; // Optional for assessments (backend sets default)
  instructions?: string; // Optional for assessments
  examScore?: number; // Optional for assessments (backend sets default)
}

export interface UpdateProctoredExamDetailsRequest {
  title: string;
  description: string;
  examType: "proctored" | "practice_assignment";
  examCategory: "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework" | "pre_assessment" | "post_assessment";
  courseId: string;
  duration: number;
  examDate?: string; // Optional for assessments (backend sets default)
  maxAttempts?: number; // Optional for assessments (backend sets default)
  passingScore?: number; // Optional for assessments (backend sets default)
  instructions?: string; // Optional for assessments
  examScore?: number; // Optional for assessments (backend sets default)
}

export interface ProctoredExam {
  examId: string;
  title: string;
  description: string;
  examType: "proctored" | "practice_assignment";
  examCategory: string;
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

export interface ProctoredExamPreview {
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

export class ProctoredExamApiService {
  // Create proctored exam
  static async createProctoredExam(data: CreateProctoredExamRequest): Promise<{ data: { examId: string } }> {
    const response = await httpClient.post("/exams/proctored", data);
    return response.data;
  }

  // Get proctored exam details
  static async getProctoredExam(examId: string): Promise<{ data: ProctoredExam }> {
    const response = await httpClient.get(`/exams/proctored/${examId}`);
    return response.data;
  }

  // Update proctored exam details
  static async updateProctoredExamDetails(examId: string, data: UpdateProctoredExamDetailsRequest): Promise<{ data: ProctoredExam }> {
    const response = await httpClient.patch(`/exams/proctored/${examId}/details`, data);
    return response.data;
  }

  // Get questions for exam
  static async getQuestions(examId: string): Promise<{ data: Question[] }> {
    const response = await httpClient.get(`/exams/${examId}/questions`);
    return response.data;
  }

  // Create question
  static async createQuestion(examId: string, data: CreateQuestionRequest): Promise<{ data: Question }> {
    const response = await httpClient.post(`/exams/${examId}/questions`, data);
    return response.data;
  }

  // Update question
  static async updateQuestion(questionId: string, data: UpdateQuestionRequest): Promise<{ data: Question }> {
    const response = await httpClient.patch(`/exams/questions/${questionId}`, data);
    return response.data;
  }

  // Delete question
  static async deleteQuestion(questionId: string): Promise<{ data: { message: string } }> {
    const response = await httpClient.delete(`/exams/questions/${questionId}`);
    return response.data;
  }

  // Get question categories
  static async getQuestionCategories(): Promise<{ data: Array<{ key: string; value: string; label: string }> }> {
    const response = await httpClient.get(`/exams/categories-test`);
    return { data: response.data.data.categories };
  }

  // Get proctored exam preview
  static async getProctoredExamPreview(examId: string): Promise<{ data: ProctoredExamPreview }> {
    const response = await httpClient.get(`/exams/proctored/${examId}/preview`);
    return response.data;
  }

  // Publish proctored exam
  static async publishProctoredExam(examId: string, data: { status: string; isActive: boolean }): Promise<{ data: ProctoredExam }> {
    const response = await httpClient.post(`/exams/proctored/${examId}/publish`, data);
    return response.data;
  }
} 