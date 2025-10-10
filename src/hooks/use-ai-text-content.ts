import { AITextContentApiService, TextContentResponse } from '@/services/ai-text-content-api';
import { useCallback, useState } from 'react';
import { toast } from 'sonner';
import { useAICourseGeneration } from './use-ai-course-generation';

export function useAITextContent() {
  const aiGeneration = useAICourseGeneration();
  const [isGeneratingText, setIsGeneratingText] = useState(false);

  /**
   * Generate text content for a lesson
   */
  const generateTextContent = useCallback(async (
    courseId: string,
    lessonTitle: string,
    userPrompt: string,
    lessonDescription?: string,
    existingContent?: string
  ): Promise<TextContentResponse> => {
    setIsGeneratingText(true);

    try {
      const response = await AITextContentApiService.generateTextContent({
        courseId,
        lessonTitle,
        lessonDescription,
        userPrompt,
        existingContent
      });

      toast.success("Text content generated successfully!");
      return response;
    } catch (error: any) {
      console.error("Error generating text content:", error);
      toast.error(error.message || "Failed to generate text content");
      throw error;
    } finally {
      setIsGeneratingText(false);
    }
  }, []);

  /**
   * Modify existing text content
   */
  const modifyTextContent = useCallback(async (
    courseId: string,
    conversationId: string,
    userPrompt: string,
    currentContent: any
  ): Promise<TextContentResponse> => {
    setIsGeneratingText(true);

    try {
      const response = await AITextContentApiService.modifyTextContent(
        courseId,
        conversationId,
        userPrompt,
        currentContent
      );

      toast.success("Text content modified successfully!");
      return response;
    } catch (error: any) {
      console.error("Error modifying text content:", error);
      toast.error(error.message || "Failed to modify text content");
      throw error;
    } finally {
      setIsGeneratingText(false);
    }
  }, []);

  return {
    // Inherit all functionality from the base AI course generation hook
    ...aiGeneration,

    // Add text-specific functionality
    generateTextContent,
    modifyTextContent,
    isGeneratingText,
  };
}
