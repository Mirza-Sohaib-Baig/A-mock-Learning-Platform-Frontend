"use client";

import { useState, use } from "react";
import { useRouter } from "next/navigation";
import { CourseBuilderHeader } from "./_components/course-builder-header";
import { ContentDisplay } from "./_components/content-display";
import { ChatInterface } from "./_components/chat-interface";
import { Message, StructuredContent } from "./_models";
import { defaultContent } from "./content";
import { Header } from "@/app/(dashboard)/_components/header";
import { useCourseById } from "@/hooks/use-courses";

export default function CourseBuilder({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([]);
  const [courseContent, setCourseContent] = useState<string>(defaultContent);
  const [isLoading, setIsLoading] = useState(false);

  // Unwrap params using React.use()
  const { id: courseId } = use(params);

  // Load the specific course by ID
  const { course, loading } = useCourseById(courseId);

  const handleSendMessage = async (message: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: message,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Simulate AI response - replace with actual API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content:
          "I'll help you build your course content. Based on your request, I'm updating the course outline...",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Example of handling structured JSON response from GPT
      // Replace this with actual API response processing
      if (message.toLowerCase().includes("create module")) {
        const structuredContent: StructuredContent = {
          type: "course_outline",
          title: "Updated Course Outline",
          description: "Course content updated based on your request",
          modules: [
            {
              title: "Module 1: Introduction",
              description: "Getting started with the fundamentals",
              lessons: [
                {
                  title: "Lesson 1.1: Overview",
                  content: "Introduction to the key concepts",
                  objectives: [
                    "Understand basic principles",
                    "Set up development environment",
                  ],
                },
              ],
            },
          ],
        };
        // Convert structured content to HTML
        const htmlContent = `
          <h1>${structuredContent.title}</h1>
          <p>${structuredContent.description}</p>
          ${structuredContent.modules
            ?.map(
              (module) => `
            <h2>${module.title}</h2>
            <p>${module.description}</p>
            ${module.lessons
              ?.map(
                (lesson) => `
              <h3>${lesson.title}</h3>
              <p>${lesson.content}</p>
              ${
                lesson.objectives
                  ? `
                <h4>Learning Objectives:</h4>
                <ul>
                  ${lesson.objectives.map((obj) => `<li>${obj}</li>`).join("")}
                </ul>
              `
                  : ""
              }
            `
              )
              .join("")}
          `
            )
            .join("")}
        `;
        setCourseContent(htmlContent);
      }
    } catch (error) {
      console.error("Error sending message:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAndExit = () => {
    // Save course content and navigate back
    router.push("admin/courses");
  };

  const handleProceed = () => {
    // Proceed to next step
    console.log("Proceeding to next step");
    router.push(`/lesson-editor/${courseId}`);
  };

  const handleBack = () => {
    router.back();
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <Header>
        <div>
          <h5 className="font-semibold text-base text-black">{course?.title || 'Course Builder'}</h5>
        </div>
      </Header>
      <div className="flex-shrink-0 border-gray-200">
        <CourseBuilderHeader
          onSaveAndExit={handleSaveAndExit}
          onProceed={handleProceed}
          courseTitle={course?.title || 'Course Builder'}
        />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-0">
        {/* Content Display */}
        <div className="flex-1 overflow-hidden">
          <ContentDisplay content={courseContent} />
        </div>

        {/* Chat Interface */}
        <div className="flex-shrink-0">
          <ChatInterface
            onSendMessage={handleSendMessage}
            isLoading={isLoading}
            placeholder="Type your prompt here.."
          />
        </div>
      </div>
    </div>
  );
}
