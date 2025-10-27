import { httpClient } from "@/config/http-client";

// Types for AI Course Generation
export interface GenerateContentRequest {
  courseId: string;
  title: string;
  description: string;
  userPrompt: string;
}

export interface ModifyContentRequest {
  courseId: string;
  title: string;
  description: string;
  conversationId: string;
  userPrompt: string;
  currentContent: CourseContent;
  modificationType: "add_section" | "remove_section" | "modify_section" | "change_difficulty" | "update_objectives";
}

export interface SaveContentRequest {
  content: CourseContent;
  conversationId: string;
}

export interface CourseContent {
  outline: CourseSection[];
  learningObjectives: string[];
  prerequisites: string[];
  estimatedDuration: string;
  difficultyLevel: "beginner" | "intermediate" | "advanced";
}

export interface CourseTopic {
  name: string;
  description: string;
}

export interface CourseSection {
  section: string;
  topics: (string | CourseTopic)[];
  description: string;
}

export interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  contentSnapshot?: CourseContent;
}

export interface Conversation {
  conversationId: string;
  courseId: string;
  messages: ConversationMessage[];
  currentContent: CourseContent;
}

export interface ContentChange {
  type: string;
  description: string;
  section?: string;
}

export interface GenerateContentResponse {
  generatedContent: CourseContent;
  conversationId: string;
  message: string;
}

export interface ModifyContentResponse {
  modifiedContent: CourseContent;
  changes: ContentChange[];
  message: string;
}

export interface SaveContentResponse {
  courseId: string;
  message: string;
  savedAt: string;
}

// Types for conversations API
export interface ConversationSummary {
  conversationId: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  messageCount: number;
  lastMessage: ConversationMessage;
  messages: ConversationMessage[];
}

export interface ConversationsResponse {
  courseId: string;
  conversations: ConversationSummary[];
  totalConversations: number;
}

export class AICourseGenerationApiService {
  // Generate initial course content
  static async generateContent(request: GenerateContentRequest): Promise<GenerateContentResponse> {
    try {
      const response = await httpClient.post<{ 
        code: number;
        status: string;
        message: string;
        data: {
          success: boolean;
          data: GenerateContentResponse;
        };
      }>(
        "/courses/ai/generate-content",
        request
      );
      
      // Handle the nested response structure
      if (response.data?.data?.data) {
        return response.data.data.data;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to generate course content:", error);
      throw new Error(error.response?.data?.message || "Failed to generate course content");
    }
  }

  // Modify existing course content
  static async modifyContent(request: ModifyContentRequest): Promise<ModifyContentResponse> {
    try {
      const response = await httpClient.post<{ 
        code: number;
        status: string;
        message: string;
        data: {
          success: boolean;
          data: ModifyContentResponse;
        };
      }>(
        "/courses/ai/modify-content",
        request
      );
      
      // Handle the nested response structure
      if (response.data?.data?.data) {
        return response.data.data.data;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to modify course content:", error);
      throw new Error(error.response?.data?.message || "Failed to modify course content");
    }
  }

  // Get conversation history
  static async getConversation(conversationId: string): Promise<Conversation> {
    try {
      const response = await httpClient.get<{ 
        code: number;
        status: string;
        message: string;
        data: {
          success: boolean;
          data: Conversation;
        };
      }>(
        `/courses/ai/conversation/${conversationId}`
      );
      
      // Handle the nested response structure
      if (response.data?.data?.data) {
        return response.data.data.data;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to get conversation:", error);
      throw new Error(error.response?.data?.message || "Failed to get conversation");
    }
  }

  // Save course content
  static async saveContent(courseId: string, request: SaveContentRequest): Promise<SaveContentResponse> {
    try {
      const response = await httpClient.post<{ 
        code: number;
        status: string;
        message: string;
        data: {
          success: boolean;
          data: SaveContentResponse;
        };
      }>(
        `/courses/ai/${courseId}/save-content`,
        request
      );
      
      // Handle the nested response structure
      if (response.data?.data?.data) {
        return response.data.data.data;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to save course content:", error);
      throw new Error(error.response?.data?.message || "Failed to save course content");
    }
  }

  // Get all conversations for a course
  static async getCourseConversations(courseId: string): Promise<ConversationsResponse> {
    try {
      const response = await httpClient.get<{ 
        code: number;
        status: string;
        message: string;
        data: {
          success: boolean;
          data: ConversationsResponse;
        };
      }>(
        `/courses/ai/${courseId}/conversations`
      );
      
      // Handle the nested response structure
      if (response.data?.data?.data) {
        return response.data.data.data;
      }
      
      throw new Error("Invalid response format");
    } catch (error: any) {
      console.error("Failed to get course conversations:", error);
      throw new Error(error.response?.data?.message || "Failed to get course conversations");
    }
  }
} 