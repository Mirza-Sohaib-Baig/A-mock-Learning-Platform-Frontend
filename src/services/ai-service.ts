import { httpClient } from "@/config/http-client";

export interface AIQuestionSuggestionRequest {
  courseName: string;
  courseId: string;
  questionType?: string;
  difficulty?: string;
  category?: string;
  numberOfQuestions?: number;
}

export interface AIQuestionSuggestion {
  question: string;
  questionType?: string;
  options?: {
    A: string;
    B: string;
    C: string;
    D: string;
  };
  correctAnswer: string | string[];
  explanation?: string;
  difficulty: string;
  category: string;
}

export interface AIQuestionSuggestionResponse {
  suggestions: AIQuestionSuggestion[];
  totalGenerated: number;
}

export class AIService {
  static async generateQuestionSuggestions(
    request: AIQuestionSuggestionRequest
  ): Promise<AIQuestionSuggestionResponse> {
    try {
      const response = await httpClient.post("/ai/generate-questions", request);

      // Handle the backend response structure
      if (response.data && response.data.data) {
        return {
          suggestions: response.data.data.suggestions || [],
          totalGenerated: response.data.data.totalGenerated || 0,
        };
      }

      return {
        suggestions: [],
        totalGenerated: 0,
      };
    } catch (error: any) {
      console.error("AI Service Error:", error);

      // Check for specific error types
      if (error.response?.status === 401) {
        throw new Error("Authentication required. Please log in again.");
      } else if (error.response?.status === 429) {
        throw new Error(
          "Rate limit exceeded. Please wait a moment before trying again."
        );
      } else if (error.response?.status === 500) {
        throw new Error(
          "AI service is temporarily unavailable. Please try again later."
        );
      } else {
        throw new Error(
          "Failed to generate question suggestions. Please try again."
        );
      }
    }
  }

  // Health check method to verify AI service status
  static async checkAIHealth(): Promise<boolean> {
    try {
      const response = await httpClient.get("/ai/health");
      return response.data?.data?.openaiConfigured === true;
    } catch (error) {
      console.error("AI Health Check Error:", error);
      return false;
    }
  }
}
