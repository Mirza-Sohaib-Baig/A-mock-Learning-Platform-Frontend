import { httpClient } from "@/config/http-client";

// Types for Question Library
export interface QuestionLibraryItem {
  questionId: string;
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "essay" | "short_answer" | "matching" | "fill_in_the_blank" | "numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  points: number;
  options?: { [key: string]: any };
  correctAnswer?: { answer: string; explanation?: string };
  explanation?: string;
  isRequired: boolean;
  isActive: boolean;
  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateQuestionLibraryRequest {
  questionText: string;
  questionType: "multiple_choice" | "true_false" | "essay" | "short_answer" | "matching" | "fill_in_the_blank" | "numerical";
  difficultyLevel: "easy" | "medium" | "hard";
  category: string;
  points: number;
  options?: { [key: string]: any };
  correctAnswer?: { answer: string; explanation?: string };
  explanation?: string;
  isRequired: boolean;
  isActive: boolean;
}

export interface UpdateQuestionLibraryRequest {
  questionText?: string;
  questionType?: "multiple_choice" | "true_false" | "essay" | "short_answer" | "matching" | "fill_in_the_blank" | "numerical";
  difficultyLevel?: "easy" | "medium" | "hard";
  category?: string;
  points?: number;
  options?: { [key: string]: any };
  correctAnswer?: { answer: string; explanation?: string };
  explanation?: string;
  isRequired?: boolean;
  isActive?: boolean;
}

export interface QuestionLibraryQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  questionType?: string;
  difficultyLevel?: string;
  category?: string;
  isActive?: boolean;
}

export interface QuestionLibraryResponse {
  items: QuestionLibraryItem[];
  total: number;
}

export interface QuestionCategory {
  key: string;
  value: string;
  label: string;
}

export interface AddQuestionsToExamRequest {
  questionIds: string[];
  order?: number;
  points?: number;
}

export class QuestionLibraryApiService {
  // Get all questions from library
  static async getQuestions(params?: QuestionLibraryQueryParams): Promise<{ data: QuestionLibraryResponse }> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.questionType) queryParams.append('questionType', params.questionType);
    if (params?.difficultyLevel) queryParams.append('difficultyLevel', params.difficultyLevel);
    if (params?.category) queryParams.append('category', params.category);
    if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

    const url = `/question-library${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await httpClient.get(url);
    return response.data;
  }

  // Get question by ID
  static async getQuestionById(questionId: string): Promise<{ data: QuestionLibraryItem }> {
    const response = await httpClient.get(`/question-library/${questionId}`);
    return response.data;
  }

  // Create question in library
  static async createQuestion(data: CreateQuestionLibraryRequest): Promise<{ data: QuestionLibraryItem }> {
    const response = await httpClient.post('/question-library', data);
    return response.data;
  }

  // Update question in library
  static async updateQuestion(questionId: string, data: UpdateQuestionLibraryRequest): Promise<{ data: QuestionLibraryItem }> {
    const response = await httpClient.patch(`/question-library/${questionId}`, data);
    return response.data;
  }

  // Delete question from library
  static async deleteQuestion(questionId: string): Promise<{ data: { message: string } }> {
    const response = await httpClient.delete(`/question-library/${questionId}`);
    return response.data;
  }

  // Duplicate question in library
  static async duplicateQuestion(questionId: string): Promise<{ data: QuestionLibraryItem }> {
    const response = await httpClient.post(`/question-library/duplicate/${questionId}`);
    return response.data;
  }

  // Get question categories
  static async getCategories(): Promise<{ data: QuestionCategory[] }> {
    const response = await httpClient.get('/question-library/categories');
    return response.data;
  }

  // Get questions by category
  static async getQuestionsByCategory(category: string, params?: QuestionLibraryQueryParams): Promise<{ data: QuestionLibraryResponse }> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.questionType) queryParams.append('questionType', params.questionType);
    if (params?.difficultyLevel) queryParams.append('difficultyLevel', params.difficultyLevel);
    if (params?.isActive !== undefined) queryParams.append('isActive', params.isActive.toString());

    const url = `/question-library/categories/${category}${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await httpClient.get(url);
    return response.data;
  }

  // Add questions from library to exam
  static async addQuestionsToExam(examId: string, data: AddQuestionsToExamRequest): Promise<{ data: QuestionLibraryItem[] }> {
    const response = await httpClient.post(`/question-library/exams/${examId}/add-questions`, data);
    return response.data;
  }

  // Get questions from library (via exams endpoint)
  static async getQuestionsFromLibrary(params?: QuestionLibraryQueryParams): Promise<{ data: QuestionLibraryResponse }> {
    const queryParams = new URLSearchParams();
    
    if (params?.page) queryParams.append('page', params.page.toString());
    if (params?.limit) queryParams.append('limit', params.limit.toString());
    if (params?.search) queryParams.append('search', params.search);
    if (params?.questionType) queryParams.append('questionType', params.questionType);
    if (params?.difficultyLevel) queryParams.append('difficultyLevel', params.difficultyLevel);
    if (params?.category) queryParams.append('category', params.category);

    const url = `/exams/questions/library${queryParams.toString() ? `?${queryParams.toString()}` : ''}`;
    const response = await httpClient.get(url);
    return response.data;
  }
} 