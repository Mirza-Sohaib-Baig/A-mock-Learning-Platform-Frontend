"use client";

import { Button } from "@/components/ui/button";
import { FocusModeButton } from "@/components/ui/focus-mode-button";
import { AlertCircle } from "lucide-react";
import { useState } from "react";
import { useFocusMode } from "../_contexts/focus-mode-context";
import { AssignmentDisplay } from "./assignment-display";
import { QuizDisplay } from "./quiz-display";
import { ReadingContent } from "./reading-content";
import { VideoContent } from "./video-content";

interface ContentItem {
  id: string;
  title: string;
  type: "reading" | "video" | "assignment" | "quiz" | "exam";
  duration?: string;
  completed: boolean;
  path?: string;
}

interface CourseContentMainProps {
  activeFile: ContentItem | null;
  contentData?: any;
  loading?: boolean;
  courseId?: string;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  onQuizTakingChange?: (isTaking: boolean) => void;
  courseContent?: any; // Add course manifest data
}

export function CourseContentMain({
  activeFile,
  contentData,
  loading = false,
  courseId,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
  onQuizTakingChange,
  courseContent,
}: CourseContentMainProps) {
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  // Always call hooks at the top level, regardless of content type
  const [isQuizTaking, setIsQuizTaking] = useState(false);

  // Handle quiz taking state changes
  const handleQuizTakingChange = (taking: boolean) => {
    setIsQuizTaking(taking);
    onQuizTakingChange?.(taking);
  };

  // Default content for Why Python section
  const defaultContent = {
    title: "Why Python?",
    sections: [
      {
        title: "Introduction to Python",
        content: `Python is a high-level, interpreted programming language known for its simplicity and readability. It was created by Guido van Rossum and first released in 1991. Python's design philosophy emphasizes code readability with its notable use of significant whitespace.

Python features a dynamic type system and automatic memory management. It supports multiple programming paradigms, including structured (particularly procedural), object-oriented, and functional programming. Python is often described as a "batteries included" language due to its comprehensive standard library.

Python interpreters are available for many operating systems. A global community of programmers maintains and develops CPython, an open source reference implementation of Python.`,
      },
      {
        title: "Categories",
        categories: [
          {
            title: "Web Development",
            description:
              "Python is widely used in web development with frameworks like Django and Flask.",
          },
          {
            title: "Data Science",
            description:
              "Python is the go-to language for data analysis and machine learning.",
          },
          {
            title: "Automation",
            description:
              "Python excels at automating repetitive tasks and system administration.",
          },
        ],
      },
    ],
  };

  // Helper function to get content type label
  const getContentTypeLabel = (type?: string) => {
    switch (type) {
      case "reading":
        return "Reading Material";
      case "video":
        return "Video Content";
      case "assignment":
        return "Assignment";
      case "quiz":
        return "Quiz";
      case "exam":
        return "Exam";
      default:
        return "Content";
    }
  };

  // Check if this is the Why Python content
  const isWhyPythonContent = activeFile?.title === "Why Python?";

  // Debug: Log contentData to understand what we're receiving
  console.log("CourseContentMain - contentData:", contentData);
  console.log("CourseContentMain - contentData type:", typeof contentData);
  console.log("CourseContentMain - contentData length:", contentData?.length);
  console.log("CourseContentMain - isWhyPythonContent:", isWhyPythonContent);

  // Show error state if contentData is null/undefined/empty and we're not in Why Python content
  const hasContent =
    contentData &&
    (typeof contentData === "string"
      ? contentData.trim() !== ""
      : typeof contentData === "object"
      ? Object.keys(contentData).length > 0
      : contentData !== null && contentData !== undefined);

  if (!hasContent && !isWhyPythonContent) {
    console.log(
      "CourseContentMain - Showing 'Content not available' because:",
      {
        contentData,
        hasContent,
        isWhyPythonContent,
      }
    );
    return (
      <div className="flex-1 bg-white flex flex-col h-full">
        <div className="flex justify-between items-center p-6 pb-0 flex-shrink-0">
          <h2 className="text-xs font-semibold text-black">
            {activeFile?.title || "Content"}
          </h2>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          <div className="space-y-6 py-6">
            <div className="bg-white border border-[#E4E4E4] rounded-[10px] p-5">
              <div className="text-center text-gray-500">
                <AlertCircle className="h-8 w-8 mx-auto mb-2" />
                <p>Content not available</p>
                <p className="text-xs mt-2">
                  Debug: contentData = {JSON.stringify(contentData)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Show loading state
  if (loading) {
    return (
      <div className="flex-1 bg-white flex flex-col h-full">
        <div className="flex justify-between items-center p-6 pb-0 flex-shrink-0">
          <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
        </div>
        <div className="flex-1 overflow-y-auto px-6">
          <div className="space-y-6 py-6">
            <div className="bg-white border border-[#E4E4E4] rounded-[10px] p-5">
              <div className="h-4 bg-gray-200 rounded w-24 mb-4 animate-pulse"></div>
              <div className="space-y-2">
                <div className="h-3 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-5/6 animate-pulse"></div>
                <div className="h-3 bg-gray-200 rounded w-4/6 animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Get the content to display
  const content = activeFile;
  const displayTitle = content?.title || "Content";

  // Show VideoContent for video type
  if (content?.type === "video") {
    // Find moduleSlug from courseContent
    let moduleSlug = 'default-module';
    if (courseContent?.modules && content?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (module.lessons?.some(lesson => lesson.slug === content.lesson.slug)) {
          moduleSlug = module.slug;
          break;
        }
      }
    }

    return (
      <VideoContent
        title={content?.lesson?.title || content.title}
        duration={content.duration || "0m"}
        viewCount="321,198"
        onNext={onNext}
        onPrevious={onPrevious}
        canGoNext={canGoNext}
        canGoPrevious={canGoPrevious}
        contentData={contentData}
        lessonSlug={content?.lesson?.slug}
        moduleSlug={moduleSlug}
        contentId={content?.id}
      />
    );
  }

  // Show AssignmentDisplay for assignment type
  if (
    content?.type === "assignment" ||
    contentData?.type === "assignment" ||
    contentData?.content?.type === "assignment"
  ) {
    // Debug: Log the contentData to see what we're receiving
    console.log("CourseContentMain - Assignment contentData:", contentData);
    console.log("CourseContentMain - Assignment content:", content);
    console.log("CourseContentMain - Assignment type check:", {
      contentType: content?.type,
      contentDataType: contentData?.type,
      nestedType: contentData?.content?.type,
    });

    // Construct assignment path from activeFile data
    const rawPath = activeFile?.file?.path || activeFile?.path || "";
    // Remove .json extension if present (backend expects path without extension)
    const assignmentPath = rawPath.replace(/\.json$/, "");
    
    console.log("AssignmentDisplay - Constructing assignment path:", {
      activeFile,
      filePath: activeFile?.file?.path,
      path: activeFile?.path,
      rawPath,
      finalPath: assignmentPath
    });

    // Find moduleSlug from courseContent (same logic as VideoContent)
    let moduleSlug = 'default-module';
    if (courseContent?.modules && content?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (module.lessons?.some(lesson => lesson.slug === content.lesson.slug)) {
          moduleSlug = module.slug;
          break;
        }
      }
    }

    return (
      <AssignmentDisplay
        content={contentData || {}}
        title={content?.title || "Assignment"}
        courseId={courseId || ""}
        assignmentPath={assignmentPath}
        lessonSlug={content?.lesson?.slug}
        moduleSlug={moduleSlug}
        onNext={onNext}
        onPrevious={onPrevious}
        canGoNext={canGoNext}
        canGoPrevious={canGoPrevious}
      />
    );
  }

  // Show QuizDisplay for quiz type
  if (
    content?.type === "quiz" ||
    contentData?.type === "quiz" ||
    contentData?.content?.type === "quiz"
  ) {
    // Find moduleSlug from courseContent
    let moduleSlug = 'default-module';
    if (courseContent?.modules && content?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (module.lessons?.some(lesson => lesson.slug === content.lesson.slug)) {
          moduleSlug = module.slug;
          break;
        }
      }
    }

    // Debug: Log the contentData to see what we're receiving
    console.log("CourseContentMain - Quiz contentData:", contentData);
    console.log("CourseContentMain - Quiz content:", content);
    console.log("CourseContentMain - Quiz type check:", {
      contentType: content?.type,
      contentDataType: contentData?.type,
      nestedType: contentData?.content?.type,
      moduleSlug: moduleSlug,
    });

    return (
      <QuizDisplay
        content={contentData || {}}
        title={content?.title || "Quiz"}
        onNext={onNext}
        onPrevious={onPrevious}
        canGoNext={canGoNext}
        canGoPrevious={canGoPrevious}
        onQuizTakingChange={handleQuizTakingChange}
        courseContent={courseContent}
        lessonSlug={content?.lesson?.slug}
        moduleSlug={moduleSlug}
        contentId={content?.id}
      />
    );
  }

  // Show ReadingContent for reading type or default content
  if (
    content?.type === "reading" ||
    contentData?.type === "reading" ||
    contentData?.content?.type === "reading" ||
    (!content?.type && !contentData?.type && !contentData?.content?.type) // Default to reading for unspecified content
  ) {
    // Find moduleSlug from courseContent
    let moduleSlug = 'default-module';
    if (courseContent?.modules && content?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (module.lessons?.some(lesson => lesson.slug === content.lesson.slug)) {
          moduleSlug = module.slug;
          break;
        }
      }
    }

    const displayContent = contentData?.content || contentData?.html || contentData || defaultContent.sections[0].content;
    
    return (
      <ReadingContent
        title={content?.lesson?.title || content?.title || displayTitle}
        content={displayContent}
        onNext={onNext}
        onPrevious={onPrevious}
        canGoNext={canGoNext}
        canGoPrevious={canGoPrevious}
        lessonSlug={content?.lesson?.slug}
        moduleSlug={moduleSlug}
        contentId={content?.id}
      />
    );
  }

  // Debug: Log what's happening
  console.log(
    "CourseContentMain - No specific type detected, showing default content"
  );
  console.log("CourseContentMain - content type:", content?.type);
  console.log("CourseContentMain - contentData type:", contentData?.type);
  console.log("CourseContentMain - contentData:", contentData);

  // Display fetched content or default content
  const displayContent =
    contentData?.content ||
    contentData?.html ||
    contentData ||
    defaultContent.sections[0].content;

  // Prepare HTML content for rendering
  const htmlContent =
    (isWhyPythonContent
      ? defaultContent.sections[0].content
      : typeof displayContent === "string"
      ? displayContent
      : JSON.stringify(displayContent, null, 2)) || "";

  return (
    <div className="flex-1 bg-white flex flex-col h-full">
      {/* Content Title */}
      <div className="flex justify-between items-center p-6 pb-0 flex-shrink-0">
        <h2 className="text-xs font-semibold text-black">
          {isWhyPythonContent ? defaultContent.title : displayTitle}
        </h2>
        <FocusModeButton />
      </div>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto px-6">
        <div className="space-y-6 py-6">
          {/* Main Content Section */}
          <div className="bg-white border border-[#E4E4E4] rounded-[10px] p-5">
            <h3 className="text-xs font-semibold text-[#333333] mb-4 leading-[19px]">
              {isWhyPythonContent
                ? defaultContent.sections[0].title
                : `🌟 ${getContentTypeLabel(content?.type)}`}
            </h3>
            <div
              className="text-xs font-medium text-[#666666] leading-[19px] prose prose-sm max-w-none"
              style={
                {
                  "--tw-prose-body": "#666666",
                  "--tw-prose-headings": "#333333",
                  "--tw-prose-links": "#3b82f6",
                  "--tw-prose-bold": "#333333",
                  "--tw-prose-counters": "#666666",
                  "--tw-prose-bullets": "#666666",
                  "--tw-prose-hr": "#e5e7eb",
                  "--tw-prose-quotes": "#666666",
                  "--tw-prose-quote-borders": "#e5e7eb",
                  "--tw-prose-captions": "#666666",
                  "--tw-prose-code": "#333333",
                  "--tw-prose-pre-code": "#e5e7eb",
                  "--tw-prose-pre-bg": "#f9fafb",
                  "--tw-prose-th-borders": "#d1d5db",
                  "--tw-prose-td-borders": "#e5e7eb",
                } as React.CSSProperties
              }
              dangerouslySetInnerHTML={{ __html: htmlContent }}
            />
          </div>

          {/* Categories Section - only show for Why Python content */}
          {isWhyPythonContent && (
            <div className="space-y-6">
              <div className="flex gap-6">
                {/* Left Column - Categories */}
                <div className="w-[230px] bg-[#F4F6F8] rounded-[10px] p-5 space-y-6">
                  <div className="space-y-4">
                    {defaultContent.sections[1]?.categories?.map(
                      (category, index) => (
                        <div key={index} className="space-y-2">
                          <h4 className="text-xs font-semibold text-[#333333] leading-[19px]">
                            {category.title}
                          </h4>
                          {category.description && (
                            <p className="text-xs font-medium text-[#666666] leading-[19px]">
                              {category.description}
                            </p>
                          )}
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Right Column - Additional Content */}
                <div className="flex-1 bg-[#F4F6F8] rounded-[10px] p-5">
                  <h4 className="text-xs font-semibold text-[#333333] mb-4 leading-[19px]">
                    Python's Advantages Over Other Languages
                  </h4>
                  <div className="space-y-3">
                    <div className="text-xs font-medium text-[#666666] leading-[19px]">
                      • <strong>Readability:</strong> Python's syntax is clear
                      and readable, making it easier to learn and maintain.
                    </div>
                    <div className="text-xs font-medium text-[#666666] leading-[19px]">
                      • <strong>Versatility:</strong> Python can be used for web
                      development, data analysis, AI, automation, and more.
                    </div>
                    <div className="text-xs font-medium text-[#666666] leading-[19px]">
                      • <strong>Large Community:</strong> Extensive libraries
                      and frameworks available for various use cases.
                    </div>
                    <div className="text-xs font-medium text-[#666666] leading-[19px]">
                      • <strong>Cross-platform:</strong> Python runs on Windows,
                      macOS, and Linux without modification.
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Navigation Buttons */}
      {(onNext || onPrevious) && (
        <div className="flex justify-between items-center p-6 pt-0 flex-shrink-0">
          <Button
            variant="outline"
            onClick={onPrevious}
            disabled={!canGoPrevious}
            className="flex items-center gap-2"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-chevron-left h-4 w-4"
            >
              <path d="m15 18-6-6 6-6"></path>
            </svg>
            Previous
          </Button>
          <Button
            onClick={onNext}
            // disabled={!canGoNext}
            className="flex items-center gap-2"
          >
            {canGoNext ? "Next" : "Finish"}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-chevron-right h-4 w-4"
            >
              <path d="m9 18 6-6-6-6"></path>
            </svg>
          </Button>
        </div>
      )}
    </div>
  );
}
