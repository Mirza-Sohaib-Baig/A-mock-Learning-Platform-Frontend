import { AITextContentApiService, TextContentResponse } from '@/services/ai-text-content-api';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';

export function useLessonAIContent() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);

  /**
   * Generate full lesson content for a specific lesson
   * This is completely separate from course generation AI
   */
  const generateLessonContent = useCallback(async (
    courseId: string,
    lessonTitle: string,
    userPrompt: string,
    lessonDescription?: string,
    existingContent?: string
  ): Promise<TextContentResponse> => {
    setIsGenerating(true);

    try {
      const response = await AITextContentApiService.generateTextContent({
        courseId,
        lessonTitle,
        lessonDescription,
        userPrompt,
        existingContent,
        context: `Lesson Content - ${lessonTitle}` // Separate context for lesson content
      });

      // Store conversation ID for this lesson
      setConversationId(response.conversationId);

      toast.success("Lesson content generated successfully!");
      return response;
    } catch (error: any) {
      console.error("Error generating lesson content:", error);
      toast.error(error.message || "Failed to generate lesson content");
      throw error;
    } finally {
      setIsGenerating(false);
    }
  }, []);

  /**
   * Modify existing lesson content
   */
  const modifyLessonContent = useCallback(async (
    courseId: string,
    userPrompt: string,
    currentContent: any
  ): Promise<TextContentResponse> => {
    if (!conversationId) {
      throw new Error("No active lesson conversation. Please generate content first.");
    }

    setIsGenerating(true);

    try {
      const response = await AITextContentApiService.modifyTextContent(
        courseId,
        conversationId,
        userPrompt,
        currentContent
      );

      toast.success("Lesson content modified successfully!");
      return response;
    } catch (error: any) {
      console.error("Error modifying lesson content:", error);
      toast.error(error.message || "Failed to modify lesson content");
      throw error;
    } finally {
      setIsGenerating(false);
    }
  }, [conversationId]);

  /**
   * Reset the lesson AI context
   */
  const resetLessonContext = useCallback(() => {
    setConversationId(null);
  }, []);

  return {
    generateLessonContent,
    modifyLessonContent,
    isGenerating,
    conversationId,
    resetLessonContext,
  };
}
