"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAICourseGeneration } from "@/hooks/use-ai-course-generation";
import { useCourseById } from "@/hooks/use-courses";
import { convertAIContentToCourseStructure, createDefaultLessonContent } from "@/lib/ai-content-utils";
import { uploadFile } from "@/services/digital-ocean-api";
import { MoreHorizontal, Paperclip, Send, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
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
  } = useAICourseGeneration();

  const { course, updateCourse } = useCourseById(courseId || "");

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  const handleSendPrompt = async () => {
    if (!prompt.trim()) return;

    // Handle different scenarios
    let courseTitle = title || "";
    let courseDescription = description || "";
    let actualCourseId = courseId || "";

    // If we have context (existing course), use it
    if (context) {
      courseTitle = courseTitle || "Existing Course";
      courseDescription = courseDescription || "Course with existing content";
    } else if (!courseTitle || !courseDescription) {
      // This should not happen now since we validate in the dialog
      toast.error("Course title and description are required. Please go back to the Add Course dialog to fill them in.");
      return;
    }

    // Course ID should always be provided now
    if (!actualCourseId) {
      toast.error("Course ID is required. Please go back to the Add Course dialog.");
      return;
    }

    const userPrompt = prompt.trim();
    setPrompt("");
    setIsLoading(true);

    // Add user message immediately
    addUserMessage(userPrompt);

    try {
      // If we have context (existing course), we need to handle this differently
      if (context) {
        // For existing courses, we want to add/modify content
        // We'll use generateContent but with a specific prompt that tells the AI to add to existing content
        const addToExistingPrompt = `You are adding content to an existing course. Here is the current course structure:\n\n${context}\n\nUser Request: ${userPrompt}\n\nPlease provide the complete updated course structure that includes the existing content PLUS the new additions/modifications. Do not remove any existing content, only add or modify as requested.`;
        
        await generateContent({
          courseId: actualCourseId,
          title: courseTitle,
          description: courseDescription,
          userPrompt: addToExistingPrompt,
        });
      } else if (!currentContent) {
        // Generate initial content for new courses
        await generateContent({
          courseId: actualCourseId,
          title: courseTitle,
          description: courseDescription,
          userPrompt,
        });
      } else {
        // Modify existing content for new courses
        await modifyContent({
          courseId: actualCourseId,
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
    if (!courseId || !currentContent) {
      toast.error("No content to save");
      return;
    }

    try {
      await saveContent(courseId, currentContent);
      router.push("/admin/courses");
    } catch (error) {
      console.error("Error saving content:", error);
    }
  };

  const handleProceed = async () => {
    if (!courseId) {
      toast.error("Course ID is required");
      return;
    }

    // Check if AI has generated content
    if (!currentContent) {
      // No AI content - redirect to lesson editor for manual creation
      toast.info("No AI content generated. Redirecting to lesson editor for manual course creation.");
      router.push(`/lesson-editor/${courseId}`);
      return;
    }

    // AI has generated content - create course structure as usual
    setIsCreatingStructure(true);

    try {
      // Convert AI content to course structure using shared utility
      const courseStructure = convertAIContentToCourseStructure(currentContent, title || undefined);
      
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
      let bucketName = '';
      if (course.bucketUrl) {
        try {
          const url = new URL(course.bucketUrl);
          bucketName = url.hostname.split('.')[0];
        } catch (error) {
          console.error('Error parsing bucket URL:', error);
        }
      }

      // Save each lesson file as draft in background
      for (const courseModule of courseStructure.modules) {
        for (const lesson of courseModule.lessons) {
          for (const file of lesson.files) {
            try {
              // Create default content for this lesson
              const defaultContent = createDefaultLessonContent(lesson.title, lesson.description);
              
              // Generate file path
              const filePath = `${courseModule.slug}/${lesson.slug}/${file.path}.html`;
              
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
        <HeaderTitle>{title}</HeaderTitle>
      </Header>
      <div className="px-6 flex flex-col min-h-[calc(100vh-64px)] gap-4">
        <div className="flex items-center justify-between gap-3 pt-4">
          <Button size="icon" variant="outline">
            <MoreHorizontal />
          </Button>
          <div className="flex items-center gap-3">
            <Button
              variant="secondary"
              className="w-25"
              onClick={handleSaveAndExit}
              disabled={!isContentReady() || isSaving}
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
            {messages.length === 0 && !isLoading ? (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium mb-2">AI Course Generator</h3>
                  <p className="text-sm">
                    {context 
                      ? "I have access to your existing course content. You can ask me to add new modules, lessons, or modify existing content. For example: 'Add a module about loops' or 'Expand the data types lesson'."
                      : "Start by describing what kind of course you want to create. Be specific about topics, difficulty level, and learning objectives."
                    }
                  </p>
                </div>
              </div>
            ) : (
              <>
                {messages.map((message, index) => (
                  <ChatMessage key={index} message={message} />
                ))}
                {isLoading && <LoadingMessage />}
              </>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Chat Input */}
          <div className="flex items-center gap-2 border border-input rounded-full p-1 mt-4">
            <Button size="icon" variant="secondary" className="rounded-full">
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
