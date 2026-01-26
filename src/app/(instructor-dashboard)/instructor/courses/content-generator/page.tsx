"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAICourseGeneration } from "@/hooks/use-ai-course-generation";
import { useCourseConversations } from "@/hooks/use-course-conversations";
import { useCourseById } from "@/hooks/use-courses";
import { convertAIContentToCourseStructure, createDefaultLessonContent } from "@/lib/ai-content-utils";
import { getBucketNameFromUrl } from "@/lib/storage-utils";
import { uploadFile } from "@/services/digital-ocean-api";
import { CircleChevronLeft, Paperclip, Send, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { ChatMessage } from "../_components/chat-message";

// Loading message component
function LoadingMessage() {
  return (
    <div className="flex gap-3 justify-start">
      <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
        <Sparkles className="h-4 w-4 text-blue-600" />
      </div>
      <div className="bg-white border rounded-lg p-4 max-w-[85%]">
        <div className="flex items-center gap-2">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
          <span className="text-sm text-gray-500">AI is thinking...</span>
        </div>
      </div>
    </div>
  );
}

export default function ContentGenerator() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams.get("courseId");
  const title = searchParams.get("title");
  const description = searchParams.get("description");
  const context = searchParams.get("context");
  
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isCreatingStructure, setIsCreatingStructure] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const {
    currentContent,
    messages,
    isGenerating,
    isModifying,
    isSaving,
    generateContent,
    modifyContent,
    saveContent,
    isContentReady,
    addUserMessage,
  } = useAICourseGeneration({
    onConversationUpdate: () => {
      // Refetch conversations when new content is generated with a small delay
      // to ensure the backend has processed the new conversation
      setTimeout(() => {
        refetchConversations();
      }, 1000);
    }
  });

  const { course, updateCourse } = useCourseById(courseId || "");
  
  const {
    conversations,
    getMostRecentConversation,
    refetchConversations,
    isLoadingConversations,
  } = useCourseConversations(courseId);
  
  // Debug: Log conversations data (development only)
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Debug - Conversations loaded:', conversations);
      console.log('Debug - Total conversations:', conversations?.length);
      console.log('Debug - isLoadingConversations:', isLoadingConversations);
    }
  }, [conversations, isLoadingConversations]);

  // Get the most recent conversation or use current messages
  const mostRecentConversation = getMostRecentConversation();
  
  // Combine all messages from all conversations into a single chronological thread
  const displayMessages = useMemo(() => {
    if (process.env.NODE_ENV === 'development') {
      console.log('Debug - messages:', messages.length, messages);
      console.log('Debug - conversations:', conversations?.length);
      console.log('Debug - isGenerating:', isGenerating, 'isModifying:', isModifying);
    }
    
    // If we're actively generating content, combine current session messages with historical messages
    if (isGenerating || isModifying) {
      // Get all historical messages first
       const allHistoricalMessages = conversations?.reduce((allMessages: any[], conversation: any) => {
         return [...allMessages, ...conversation.messages];
       }, [] as any[]) || [];
      
      // Sort historical messages by timestamp
      const sortedHistorical = allHistoricalMessages.sort((a: any, b: any) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      
      // Combine with current session messages
      const combinedMessages = [...sortedHistorical, ...messages];
      
      // Remove duplicates based on timestamp and content
      const uniqueMessages = combinedMessages.filter((message, index, array) => {
        return array.findIndex(m => 
          m.timestamp === message.timestamp && 
          m.content === message.content && 
          m.role === message.role
        ) === index;
      });
      
      if (process.env.NODE_ENV === 'development') {
        console.log('Using combined messages (historical + current):', uniqueMessages.length);
      }
      return uniqueMessages.sort((a, b) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
    }
    
    // For normal viewing, combine all conversation messages into a single thread
    if (conversations && conversations.length > 0) {
      const allMessages = conversations.reduce((allMessages: any[], conversation: any) => {
        return [...allMessages, ...conversation.messages];
      }, [] as any[]);
      
      // Sort all messages chronologically
      const sortedMessages = allMessages.sort((a: any, b: any) => 
        new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
      );
      
      if (process.env.NODE_ENV === 'development') {
        console.log('Using unified conversation thread:', sortedMessages.length);
      }
      return sortedMessages;
    }
    
    // Final fallback to current session messages
    if (process.env.NODE_ENV === 'development') {
      console.log('Using fallback messages');
    }
    return messages;
  }, [messages, conversations, isGenerating, isModifying]);

  // Auto-scroll to bottom of chat only for new messages or loading states
  const [previousMessageCount, setPreviousMessageCount] = useState(0);
  
  useEffect(() => {
    // Only auto-scroll if:
    // 1. We're loading (showing loading indicator)
    // 2. New messages were added (message count increased)
    // 3. We're actively generating content
    if (isLoading || displayMessages.length > previousMessageCount || isGenerating || isModifying) {
      chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
    setPreviousMessageCount(displayMessages.length);
  }, [displayMessages, isLoading, isGenerating, isModifying, previousMessageCount]);
  
  // Get the latest content snapshot from all conversations or current content
  const getLatestContentSnapshot = () => {
    // Get all messages with content snapshots from all conversations
     if (conversations && conversations.length > 0) {
       const allMessagesWithContent = conversations.reduce((allMessages: any[], conversation: any) => {
         const messagesWithContent = conversation.messages.filter((msg: any) => msg.contentSnapshot);
         return [...allMessages, ...messagesWithContent];
       }, [] as any[]);
       
       // Sort by timestamp to get the most recent
       const sortedMessagesWithContent = allMessagesWithContent.sort((a: any, b: any) => 
         new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
       );
      
      if (sortedMessagesWithContent.length > 0) {
        return sortedMessagesWithContent[0].contentSnapshot;
      }
    }
    
    return currentContent;
  };

  const latestContent = getLatestContentSnapshot();
  
  // Check if we have content ready (either from current generation or conversation history)
  const hasContentReady = () => {
    return latestContent !== null;
  };

  const handleSendPrompt = async () => {
    if (!prompt.trim()) return;

    // Course ID is required
    if (!courseId) {
      toast.error("Course ID is required.");
      return;
    }

    const userPrompt = prompt.trim();
    setPrompt("");
    setIsLoading(true);

    // Add user message immediately
    addUserMessage(userPrompt);

     try {
       if (!currentContent) {
         // Generate initial content
         await generateContent({
           courseId,
           title: title || "Course",
           description: description || "Course description",
           userPrompt,
         });
       } else {
         // Modify existing content
         await modifyContent({
           courseId,
           title: title || "Course",
           description: description || "Course description",
           userPrompt,
           currentContent,
           modificationType: "modify_section",
         });
       }
    } catch (error) {
      console.error("Error processing prompt:", error);
      toast.error("Failed to process your request. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendPrompt();
    }
  };

  const handleSaveAndExit = async () => {
    if (!courseId || !hasContentReady()) {
      toast.error("No content to save");
      return;
    }

    try {
      await saveContent(courseId, latestContent!);
      router.push("/instructor/courses");
    } catch (error) {
      console.error("Error saving content:", error);
    }
  };

  const handleCancel = () => {
    // Navigate back to the previous page (where user came from)
    router.back();
  };

  // Function to handle back button - similar to Save & Exit
  const handleBack = async () => {
    // Check if there's any content to save
    if (hasContentReady() && courseId) {
      // If there's content, save it first (like Save & Exit)
      try {
        await saveContent(courseId, latestContent!);
        toast.success("Course saved successfully");
        // Navigate back after saving
        router.push("/instructor/courses");
      } catch (error) {
        console.error("Error saving course:", error);
        toast.error("Failed to save course");
      }
    } else {
      // No content, just navigate back (not disabled)
      router.push("/instructor/courses");
    }
  };

  const handleProceed = async () => {
    if (!courseId) {
      toast.error("Course ID is required");
      return;
    }

    // Check if AI has generated content
    if (!hasContentReady()) {
      // No AI content - redirect to lesson editor for manual creation
      toast.info("No AI content generated. Redirecting to lesson editor for manual course creation.");
      router.push(`/lesson-editor/${courseId}`);
      return;
    }

    // AI has generated content - create course structure as usual
    setIsCreatingStructure(true);

    try {
      // Convert AI content to course structure using shared utility
      const courseStructure = convertAIContentToCourseStructure(latestContent!, title || undefined);
      
      // Update course with the new structure
      await updateCourse({ manifest: courseStructure });
      
      toast.success("Course structure created successfully!");
      
      // Immediately redirect to lesson editor
      router.push(`/lesson-editor/${courseId}`);
      
      // Save all lessons as drafts in the background
      saveAllLessonsAsDraftsInBackground(courseStructure);
      
    } catch (error) {
      console.error("Error creating course structure:", error);
      toast.error("Failed to create course structure. Please try again.");
      setIsCreatingStructure(false);
    }
  };

  // Function to save all lessons as drafts in background
  const saveAllLessonsAsDraftsInBackground = async (courseStructure: any) => {
    if (!courseId || !course) {
      console.error("Course not found for background saving");
      return;
    }

    console.log("Starting background lesson saving...");

    try {
      // Extract bucket name from course
      const bucketName = getBucketNameFromUrl(course.bucketUrl);

      // Save each lesson file as draft in background
      for (const courseModule of courseStructure.modules) {
        for (const lesson of courseModule.lessons) {
          for (const file of lesson.files) {
            try {
              // Create default content for this lesson
              const defaultContent = createDefaultLessonContent(lesson.title, lesson.description);
              
              // Use the file.path directly (it already contains the complete path)
              const filePath = file.path;
              
              // Upload file content to Digital Ocean
              await uploadFile(
                courseId,
                filePath,
                defaultContent,
                file.title,
                'text/html'
              );
              
              console.log(`Background saved lesson as draft: ${filePath}`);
            } catch (error) {
              console.error(`Error saving lesson ${lesson.title} in background:`, error);
              // Continue with other lessons even if one fails
            }
          }
        }
      }

      console.log("Background lesson saving completed");
      
      // Show success toast when background process completes
      // Note: This toast will show on the lesson editor page
      setTimeout(() => {
        toast.success("All lessons saved as drafts in background!");
      }, 1000);
      
    } catch (error) {
      console.error("Background lesson saving failed:", error);
      // Show error toast
      setTimeout(() => {
        toast.error("Some lessons failed to save as drafts. You can save them manually.");
      }, 1000);
    }
  };

  return (
    <React.Fragment>
      <Header>
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleBack}
            disabled={isSaving}
            className="text-gray-600 hover:text-gray-900"
          >
            <CircleChevronLeft className="h-4 w-4" />
          </Button>
          <HeaderTitle>{title}</HeaderTitle>
        </div>
      </Header>
      <div className="px-6 flex flex-col min-h-[calc(100vh-64px)] gap-4">
        <div className="flex items-center justify-end gap-3 pt-4">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              className="w-25"
              onClick={handleCancel}
            >
              Cancel
            </Button>
            <Button
              variant="secondary"
              className="w-25"
              onClick={handleSaveAndExit}
              disabled={!hasContentReady() || isSaving}
            >
              {isSaving ? "Saving..." : "Save & Exit"}
            </Button>
            <Button 
              className="w-30" 
              onClick={handleProceed}
              disabled={isCreatingStructure}
            >
              {isCreatingStructure ? "Creating Course..." : "Proceed"}
            </Button>
          </div>
        </div>

        <div className="flex-1 flex flex-col">
          {/* Context Indicator */}
          {context && (
            <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <span className="text-sm font-medium text-blue-900">
                  AI has access to your existing course content
                </span>
              </div>
              <p className="text-xs text-blue-700 mt-1">
                The AI can add new modules, lessons, or modify existing content. It will preserve your current structure and only add the requested changes.
              </p>
            </div>
          )}
          {/* Chat Messages */}
          <div className="flex-1 overflow-y-auto space-y-4 p-4 border rounded-lg">
            
            {displayMessages.length === 0 && !isLoading && !isLoadingConversations ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium mb-2">AI Course Generator</h3>
                  <p className="text-sm">
                    Start by describing what kind of course you want to create. Be specific about topics, difficulty level, and learning objectives.
                  </p>
                </div>
              </div>
            ) : (
              <>
                 {displayMessages.map((message: any, index: number) => (
                  <ChatMessage key={`msg-${index}-${message.timestamp}`} message={message} />
                ))}
                {(isLoading || isLoadingConversations) && <LoadingMessage />}
              </>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <div className="flex items-center gap-2 border border-input rounded-full p-1 mt-4">
            <Button size="icon" variant="secondary" className="rounded-full hidden">
              <Paperclip />
            </Button>
            <Input
              placeholder="Describe your course or ask for modifications..."
              className="border-none flex-1 shadow-none"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyPress={handleKeyPress}
              disabled={isGenerating || isModifying || isLoading}
            />
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full bg-gradient"
              onClick={handleSendPrompt}
              disabled={!prompt.trim() || isGenerating || isModifying || isLoading}
            >
              {isGenerating || isModifying || isLoading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </React.Fragment>
  );
}