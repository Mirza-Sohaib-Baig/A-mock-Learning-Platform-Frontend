"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAICourseGeneration } from "@/hooks/use-ai-course-generation";
import { MoreHorizontal, Paperclip, Save, Send, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { ChatMessage } from "../_components/chat-message";
import { CourseContentDisplay } from "../_components/course-content-display";

export default function ContentGenerator() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const courseId = searchParams.get("courseId");
  const title = searchParams.get("title");
  const description = searchParams.get("description");
  
  const [prompt, setPrompt] = useState("");
  const [activeTab, setActiveTab] = useState("chat");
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
  } = useAICourseGeneration();

  // Auto-scroll to bottom of chat
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendPrompt = async () => {
    if (!prompt.trim() || !courseId || !title || !description) return;

    const userPrompt = prompt.trim();
    setPrompt("");

    try {
      if (!currentContent) {
        // Generate initial content
        await generateContent({
          courseId,
          title,
          description,
          userPrompt,
        });
      } else {
        // Modify existing content
        await modifyContent({
          courseId,
          userPrompt,
          currentContent,
          modificationType: "modify_section", // Auto-detect based on prompt
        });
      }
    } catch (error) {
      console.error("Error processing prompt:", error);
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

  const handleProceed = () => {
    if (!courseId) return;
    router.push(`/lesson-editor/${courseId}`);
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
              disabled={!isContentReady()}
            >
              Proceed
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="chat" className="flex items-center gap-2">
              <Sparkles className="h-4 w-4" />
              AI Chat
            </TabsTrigger>
            <TabsTrigger value="content" className="flex items-center gap-2">
              <Save className="h-4 w-4" />
              Generated Content
            </TabsTrigger>
          </TabsList>

          <TabsContent value="chat" className="flex-1 flex flex-col">
            {/* Chat Messages */}
            <div className="flex-1 overflow-y-auto space-y-4 p-4 border rounded-lg">
              {messages.length === 0 ? (
                <div className="flex items-center justify-center h-full text-gray-500">
                  <div className="text-center">
                    <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium mb-2">AI Course Generator</h3>
                    <p className="text-sm">
                      Start by describing what kind of course you want to create.
                      <br />
                      Be specific about topics, difficulty level, and learning objectives.
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((message, index) => (
                  <ChatMessage key={index} message={message} />
                ))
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
                disabled={isGenerating || isModifying}
              />
              <Button
                size="icon"
                variant="secondary"
                className="rounded-full bg-gradient"
                onClick={handleSendPrompt}
                disabled={!prompt.trim() || isGenerating || isModifying}
              >
                {isGenerating || isModifying ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="content" className="flex-1 overflow-y-auto">
            {currentContent ? (
              <CourseContentDisplay content={currentContent} />
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500">
                <div className="text-center">
                  <Sparkles className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium mb-2">No Content Generated Yet</h3>
                  <p className="text-sm">
                    Switch to the AI Chat tab and start generating your course content.
                  </p>
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </React.Fragment>
  );
}
