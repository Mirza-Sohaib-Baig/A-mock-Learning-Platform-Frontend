import { httpClient } from "@/config/http-client";

// Types for Proctored Exam
export interface CreateProctoredExamRequest {
  title: string;
  description: string;
  examType: "proctored";
  examCategory: "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework";
  courseId: string;
  duration: number;
  examDate: string;
  maxAttempts: number;
  passingScore: number;
  instructions: string;
}

export interface UpdateProctoredExamDetailsRequest {
  title: string;
  description: string;
  examType: "proctored";
  examCategory: "final" | "midterm" | "quiz" | "assignment" | "practical" | "project" | "homework";
  courseId: string;
  duration: number;
  examDate: string;
  maxAttempts: number;
  passingScore: number;
  instructions: string;
}

export interface ProctoredExam {
  examId: string;
  title: string;
  description: string;
  examType: "proctored";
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

export interface Question {
  questionId: string;
  questionText: string;
  questionType: "MCQ" | "True/False" | "Short Answer" | "Fill in the Blank" | "Numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  options?: QuestionOption[];
  points: number;
}

export interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface CreateQuestionRequest {
  questionText: string;
  questionType: "MCQ" | "True/False" | "Short Answer" | "Fill in the Blank" | "Numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  options?: { text: string; isCorrect: boolean }[];
  points: number;
}

export interface UpdateQuestionRequest {
  questionText: string;
  questionType: "MCQ" | "True/False" | "Short Answer" | "Fill in the Blank" | "Numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  options?: { text: string; isCorrect: boolean }[];
  points: number;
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