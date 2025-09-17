import { AICourseGenerationApiService, ConversationSummary, ConversationsResponse } from "@/services/ai-course-generation-api";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

export function useCourseConversations(courseId: string | null) {
  const [selectedConversationId, setSelectedConversationId] = useState<string | null>(null);

  // Fetch all conversations for the course
  const {
    data: conversationsData,
    isLoading: isLoadingConversations,
    error: conversationsError,
    refetch: refetchConversations
  } = useQuery<ConversationsResponse>({
    queryKey: ["course-conversations", courseId],
    queryFn: () => AICourseGenerationApiService.getCourseConversations(courseId!),
    enabled: !!courseId,
    staleTime: 30000, // 30 seconds
    cacheTime: 300000, // 5 minutes
  });

  // Fetch selected conversation details
  const {
    data: selectedConversation,
    isLoading: isLoadingSelectedConversation,
    error: selectedConversationError
  } = useQuery({
    queryKey: ["conversation", selectedConversationId],
    queryFn: () => AICourseGenerationApiService.getConversation(selectedConversationId!),
    enabled: !!selectedConversationId,
    staleTime: 10000, // 10 seconds
  });

  const conversations = conversationsData?.conversations || [];
  const totalConversations = conversationsData?.totalConversations || 0;

  // Helper function to get conversation summary by ID
  const getConversationSummary = (conversationId: string): ConversationSummary | undefined => {
    return conversations.find(conv => conv.conversationId === conversationId);
  };

  // Helper function to select a conversation
  const selectConversation = (conversationId: string | null) => {
    setSelectedConversationId(conversationId);
  };

  // Helper function to get the most recent conversation
  const getMostRecentConversation = (): ConversationSummary | null => {
    if (conversations.length === 0) return null;
    
    return conversations.reduce((latest, current) => {
      const latestDate = new Date(latest.updatedAt);
      const currentDate = new Date(current.updatedAt);
      return currentDate > latestDate ? current : latest;
    });
  };

  // Helper function to get active conversations
  const getActiveConversations = (): ConversationSummary[] => {
    return conversations.filter(conv => conv.isActive);
  };

  return {
    // Data
    conversations,
    totalConversations,
    selectedConversation,
    selectedConversationId,
    
    // Loading states
    isLoadingConversations,
    isLoadingSelectedConversation,
    
    // Errors
    conversationsError,
    selectedConversationError,
    
    // Actions
    selectConversation,
    refetchConversations,
    
    // Helper functions
    getConversationSummary,
    getMostRecentConversation,
    getActiveConversations,
  };
}
