import {
    AICourseGenerationApiService,
    ConversationMessage,
    CourseContent,
    GenerateContentRequest,
    ModifyContentRequest,
    SaveContentRequest
} from "@/services/ai-course-generation-api";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

export function useAICourseGeneration(options?: {
  onConversationUpdate?: () => void;
}) {
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [currentContent, setCurrentContent] = useState<CourseContent | null>(null);
  const [messages, setMessages] = useState<ConversationMessage[]>([]);

  // Generate initial content
  const generateContentMutation = useMutation({
    mutationFn: (request: GenerateContentRequest) => 
      AICourseGenerationApiService.generateContent(request),
    onSuccess: (data, variables) => {
      console.log("Generate content success:", data);
      setConversationId(data.conversationId);
      setCurrentContent(data.generatedContent);
      
      // Add assistant message to existing messages (user message should already be there)
      const assistantMessage: ConversationMessage = {
        role: "assistant",
        content: data.message,
        timestamp: new Date().toISOString(),
        contentSnapshot: data.generatedContent,
      };
      
      setMessages(prev => [...prev, assistantMessage]);
      toast.success("Course content generated successfully!");
      
      // Trigger conversation update callback
      options?.onConversationUpdate?.();
    },
    onError: (error: any) => {
      console.error("Generate content error:", error);
      toast.error(error.message || "Failed to generate course content");
    },
  });

  // Modify content
  const modifyContentMutation = useMutation({
    mutationFn: (request: ModifyContentRequest) => 
      AICourseGenerationApiService.modifyContent(request),
    onSuccess: (data, variables) => {
      setCurrentContent(data.modifiedContent);
      
      // Add assistant message to existing messages (user message should already be there)
      const assistantMessage: ConversationMessage = {
        role: "assistant",
        content: data.message,
        timestamp: new Date().toISOString(),
        contentSnapshot: data.modifiedContent,
      };
      
      setMessages(prev => [...prev, assistantMessage]);
      toast.success("Course content modified successfully!");
      
      // Trigger conversation update callback
      options?.onConversationUpdate?.();
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to modify course content");
    },
  });

  // Save content
  const saveContentMutation = useMutation({
    mutationFn: ({ courseId, request }: { courseId: string; request: SaveContentRequest }) => 
      AICourseGenerationApiService.saveContent(courseId, request),
    onSuccess: (data) => {
      toast.success("Course content saved successfully!");
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to save course content");
    },
  });

  // Get conversation (if conversationId exists)
  const { data: conversation, isLoading: isLoadingConversation } = useQuery({
    queryKey: ["ai-course-conversation", conversationId],
    queryFn: () => AICourseGenerationApiService.getConversation(conversationId!),
    enabled: !!conversationId,
  });

  // Update state when conversation data changes
  useEffect(() => {
    if (conversation) {
      setMessages(conversation.messages);
      setCurrentContent(conversation.currentContent);
    }
  }, [conversation]);

  // Add user message immediately
  const addUserMessage = useCallback((content: string) => {
    const userMessage: ConversationMessage = {
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    };
    setMessages(prev => [...prev, userMessage]);
  }, []);

  // Generate initial content
  const generateContent = useCallback(async (request: GenerateContentRequest) => {
    return generateContentMutation.mutateAsync(request);
  }, [generateContentMutation]);

  // Modify content
  const modifyContent = useCallback(async (request: Omit<ModifyContentRequest, 'conversationId'>) => {
    if (!conversationId) {
      throw new Error("No active conversation. Please generate content first.");
    }
    
    const fullRequest: ModifyContentRequest = {
      ...request,
      conversationId,
    };
    
    return modifyContentMutation.mutateAsync(fullRequest);
  }, [conversationId, modifyContentMutation]);

  // Save content
  const saveContent = useCallback(async (courseId: string, content: CourseContent) => {
    if (!conversationId) {
      throw new Error("No active conversation to save");
    }
    
    const request: SaveContentRequest = {
      content,
      conversationId,
    };
    
    return saveContentMutation.mutateAsync({ courseId, request });
  }, [conversationId, saveContentMutation]);

  // Reset conversation
  const resetConversation = useCallback(() => {
    setConversationId(null);
    setCurrentContent(null);
    setMessages([]);
  }, []);

  // Check if content is ready to save
  const isContentReady = useCallback(() => {
    return currentContent && conversationId;
  }, [currentContent, conversationId]);

  return {
    // State
    conversationId,
    currentContent,
    messages,
    conversation,
    
    // Loading states
    isGenerating: generateContentMutation.isPending,
    isModifying: modifyContentMutation.isPending,
    isSaving: saveContentMutation.isPending,
    isLoadingConversation,
    
    // Actions
    generateContent,
    modifyContent,
    saveContent,
    resetConversation,
    addUserMessage,
    
    // Utilities
    isContentReady,
    
    // Mutations for direct access if needed
    generateContentMutation,
    modifyContentMutation,
    saveContentMutation,
  };
} 