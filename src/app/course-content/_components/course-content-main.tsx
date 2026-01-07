"use client";

import ScormPlayer from "@/components/scorm/ScormPlayer";
import { Button } from "@/components/ui/button";
import { FocusModeButton } from "@/components/ui/focus-mode-button";
import { useScormSession } from "@/hooks/scorm/useScormSession";
import { AlertCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useFocusMode } from "../_contexts/focus-mode-context";
import { AssignmentDisplay } from "./assignment-display";
import { QuizDisplay } from "./quiz-display";
import { ReadingContent } from "./reading-content";
import { VideoContent } from "./video-content";

interface ContentItem {
  id: string;
  title: string;
  type:
    | "reading"
    | "video"
    | "assignment"
    | "quiz"
    | "exam"
    | "scorm"
    | "content";
  duration?: string;
  completed: boolean;
  path?: string;
  file?: {
    id?: string;
    path?: string;
    type?: string;
    scorm?: {
      sco_id?: string;
      version?: string;
      launch_data?: string;
    };
  };
  lesson?: {
    slug?: string;
    title?: string;
  };
  module?: {
    slug?: string;
    title?: string;
  };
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
  isLastItem?: boolean; // Add prop to indicate if this is the last item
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
  isLastItem = false,
}: CourseContentMainProps) {
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  // Always call hooks at the top level, regardless of content type
  const [isQuizTaking, setIsQuizTaking] = useState(false);
  const [authToken, setAuthToken] = useState<string>("");

  // Handle quiz taking state changes
  const handleQuizTakingChange = (taking: boolean) => {
    setIsQuizTaking(taking);
    onQuizTakingChange?.(taking);
  };

  // Get auth token from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("access_token") || "";
      setAuthToken(token);
    }
  }, []);

  // Initialize SCORM session - always call the hook but only use it for SCORM content
  // This ensures hooks are called in the same order every render (React rules of hooks)
  const scoId = activeFile?.file?.scorm?.sco_id || "";
  const backendUrl = process.env.NEXT_PUBLIC_API_URL || "";

  // Always call the hook at the top level, but it will skip if no scoId (handled in useScormSession)
  const {
    sessionData,
    loading: scormLoading,
    error: scormError,
  } = useScormSession({
    courseId: courseId || "",
    scoId: scoId,
    backendUrl: backendUrl,
    authToken: authToken,
    lessonSlug: activeFile?.lesson?.slug,
    moduleSlug: activeFile?.module?.slug,
  });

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

  // Check if this is SCORM content FIRST (before content validation)
  // Only check explicit SCORM indicators, not file extensions
  const content = activeFile;
  const isScormContent =
    content?.type === "scorm" ||
    content?.file?.type === "scorm" ||
    (content?.file?.scorm && content?.file?.scorm?.sco_id);

  // Show error state if contentData is null/undefined/empty and we're not in Why Python content
  // BUT: Allow null contentData for SCORM (it will be handled by ScormPlayer)
  const hasContent =
    contentData &&
    (typeof contentData === "string"
      ? contentData.trim() !== ""
      : typeof contentData === "object"
      ? Object.keys(contentData).length > 0
      : contentData !== null && contentData !== undefined);

  if (!hasContent && !isWhyPythonContent && !isScormContent) {
    // Show loading state if content is being fetched
    if (loading) {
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
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 mx-auto mb-2"></div>
                  <p>Loading content...</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }
    
    // Show error state only if not loading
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

  // Get the display title
  const displayTitle = content?.title || "Content";

  // Debug: Log content to check type
  // Removed verbose logging

  // Render SCORM player if this is SCORM content
  if (isScormContent) {
    // Show error if no sco_id
    if (!scoId) {
      console.error("❌ SCORM content detected but missing sco_id:", {
        activeFile,
        expectedPath: "activeFile.file.scorm.sco_id",
        actualType: content?.file?.type,
        expectedType: "scorm",
        filePath: content?.file?.path,
      });

      return (
        <div className="flex-1 bg-white flex flex-col h-full items-center justify-center">
          <div className="text-center max-w-lg p-6">
            <AlertCircle className="h-8 w-8 mx-auto mb-4 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              SCORM Content Error
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Cannot load SCORM content: Missing SCO ID. This indicates the
              SCORM package was not imported correctly.
            </p>
            <div className="bg-gray-100 p-4 rounded-md text-left mb-4">
              <p className="text-xs font-mono text-gray-700 mb-2">
                <strong>Expected:</strong> file.scorm.sco_id
              </p>
              <p className="text-xs font-mono text-gray-700 mb-2">
                <strong>File Path:</strong> {content?.file?.path || "unknown"}
              </p>
              <p className="text-xs font-mono text-gray-700">
                <strong>File Type:</strong> {content?.file?.type || "unknown"}{" "}
                (should be 'scorm')
              </p>
            </div>
            <p className="text-xs text-gray-500">
              Please contact your administrator. The backend needs to populate
              the sco_id field during SCORM import. See
              SCORM_IMPORT_BACKEND_REQUIREMENTS.md for details.
            </p>
          </div>
        </div>
      );
    }

    // Show loading state while session is initializing
    if (scormLoading || !sessionData) {
      return (
        <div className="flex-1 bg-white flex flex-col h-full items-center justify-center">
          <div className="text-center max-w-md p-6">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              Loading SCORM Content
            </h3>
            <p className="text-sm text-gray-600">
              Initializing SCORM session...
            </p>
          </div>
        </div>
      );
    }

    // Show error if session failed
    if (scormError) {
      return (
        <div className="flex-1 bg-white flex flex-col h-full items-center justify-center">
          <div className="text-center max-w-md p-6">
            <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
            <h3 className="text-lg font-semibold text-gray-900 mb-2">
              SCORM Content Error
            </h3>
            <p className="text-sm text-gray-600 mb-4">
              Failed to initialize SCORM session:
            </p>
            <p className="text-xs text-red-600">{scormError}</p>
          </div>
        </div>
      );
    }

    // Render the SCORM player with navigation
    return (
      <div className="flex-1 bg-white flex flex-col h-full">
        {/* SCORM Player */}
        <div className="flex-1 min-h-0">
          <ScormPlayer
            sessionData={sessionData}
            authToken={authToken}
            debugMode={true}
          />
        </div>

        {/* Navigation Buttons */}
        {(onNext || onPrevious) && (
          <div className="bg-white border-t border-gray-100 px-6 py-6 flex-shrink-0">
            <div className="flex justify-between">
              <Button
                variant="outline"
                className="w-[100px] h-[30px] bg-white border border-[#EAECEF] rounded-[5px] text-xs font-medium text-[#6B7987] disabled:opacity-50"
                onClick={onPrevious}
                disabled={!canGoPrevious}
              >
                Back
              </Button>
              <Button
                className="w-[100px] h-[30px] bg-[#0C5FED] rounded-[5px] text-xs font-medium text-white disabled:opacity-50"
                onClick={onNext}
                disabled={!canGoNext}
              >
                Next
              </Button>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Show VideoContent for video type
  if (content?.type === "video") {
    // Find moduleSlug from courseContent
    let moduleSlug = "default-module";
    if (courseContent?.modules && content?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (
          module.lessons?.some(
            (lesson: any) => lesson.slug === content.lesson?.slug
          )
        ) {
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
  // Handle deeply nested structure: content.content.content (new API format)
  const isAssignmentType =
    content?.type === "assignment" ||
    contentData?.type === "assignment" ||
    contentData?.content?.type === "assignment" ||
    contentData?.content?.content?.type === "assignment";

  if (isAssignmentType) {
    // Debug: Log the contentData to see what we're receiving
    console.log("CourseContentMain - Assignment contentData:", contentData);
    console.log("CourseContentMain - Assignment content:", content);
    console.log("CourseContentMain - Assignment type check:", {
      contentType: content?.type,
      contentDataType: contentData?.type,
      nestedType: contentData?.content?.type,
      deeplyNestedType: contentData?.content?.content?.type,
    });

    // Extract title from nested structure (new API format)
    const assignmentTitle =
      content?.title ||
      contentData?.content?.content?.title ||
      contentData?.content?.title ||
      contentData?.title ||
      "Assignment";

    // Construct assignment path from activeFile data
    const rawPath = activeFile?.file?.path || activeFile?.path || "";
    // Remove .json extension if present (backend expects path without extension)
    const assignmentPath = rawPath.replace(/\.json$/, "");

    console.log("AssignmentDisplay - Constructing assignment path:", {
      activeFile,
      filePath: activeFile?.file?.path,
      path: activeFile?.path,
      rawPath,
      finalPath: assignmentPath,
    });

    // Find moduleSlug from multiple sources
    let moduleSlug: string | undefined = undefined;
    
    // First, try to extract from file path (most reliable)
    if (rawPath && rawPath.includes("/")) {
      const pathParts = rawPath.split("/");
      if (pathParts.length >= 1) {
        moduleSlug = pathParts[0]; // Extract "module-X" from the path
        console.log("Extracted moduleSlug from path:", moduleSlug);
      }
    }
    
    // Second, try to get from content.lesson.moduleSlug
    if (!moduleSlug && content?.lesson?.moduleSlug) {
      moduleSlug = content.lesson.moduleSlug;
      console.log("Using moduleSlug from content.lesson:", moduleSlug);
    }
    
    // Third, try to find from courseContent (same logic as VideoContent)
    if (!moduleSlug && courseContent?.modules && content?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (
          module.lessons?.some(
            (lesson: any) => lesson.slug === content.lesson?.slug
          )
        ) {
          moduleSlug = module.slug;
          console.log("Found moduleSlug from courseContent:", moduleSlug);
          break;
        }
      }
    }
    
    // Final fallback
    if (!moduleSlug) {
      moduleSlug = "default-module";
      console.warn("Using default moduleSlug - this may cause progress tracking issues");
    }

    return (
      <AssignmentDisplay
        content={contentData || {}}
        title={assignmentTitle}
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
    let moduleSlug = "default-module";
    if (courseContent?.modules && content?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (
          module.lessons?.some(
            (lesson: any) => lesson.slug === content.lesson?.slug
          )
        ) {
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
  // BUT NEVER for SCORM content (additional safeguard)
  if (
    !isScormContent && // Additional safeguard
    (content?.type === "reading" ||
      contentData?.type === "reading" ||
      contentData?.content?.type === "reading" ||
      (!content?.type && !contentData?.type && !contentData?.content?.type)) // Default to reading for unspecified content
  ) {
    // Find moduleSlug from courseContent
    let moduleSlug = "default-module";
    if (courseContent?.modules && content?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (
          module.lessons?.some(
            (lesson: any) => lesson.slug === content.lesson?.slug
          )
        ) {
          moduleSlug = module.slug;
          break;
        }
      }
    }

    const displayContent =
      contentData?.content ||
      contentData?.html ||
      contentData ||
      defaultContent.sections[0].content;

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
  // Removed verbose logging

  // FINAL SAFEGUARD: If this is SCORM content, show the message instead of rendering HTML
  if (isScormContent) {
    console.warn(
      "⚠️ SCORM content reached default renderer! Showing SCORM message instead."
    );
    return (
      <div className="flex-1 bg-white flex flex-col h-full items-center justify-center">
        <div className="text-center max-w-md p-6">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg
              className="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            SCORM Content
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            This is SCORM content that opens in a separate window for the best
            learning experience.
          </p>
          <p className="text-xs text-gray-500">
            Click on the content in the sidebar to launch it in a new window.
          </p>
        </div>
      </div>
    );
  }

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

  // SAFETY CHECK: Prevent SCORM HTML from being rendered with dangerouslySetInnerHTML
  // This is a last-resort protection in case SCORM content gets through other checks
  const looksLikeScormHtml =
    typeof htmlContent === "string" &&
    (htmlContent.includes("scormcontent/") ||
      htmlContent.includes("js/bundle.css") ||
      htmlContent.includes("LMSInitialize") ||
      htmlContent.includes("API_1484_11") ||
      htmlContent.includes("SCORM"));

  if (looksLikeScormHtml) {
    console.error(
      "🚨 SCORM HTML detected in regular content path - preventing render"
    );
    return (
      <div className="flex-1 bg-white flex flex-col h-full items-center justify-center">
        <div className="text-center max-w-md p-6">
          <AlertCircle className="h-8 w-8 mx-auto mb-2 text-red-500" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Content Error
          </h3>
          <p className="text-sm text-gray-600">
            SCORM content detected in wrong rendering path. Please refresh the
            page.
          </p>
        </div>
      </div>
    );
  }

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
          {/* Hide Next button for quiz content to prevent skipping */}
          {!(content?.type === "quiz" || contentData?.type === "quiz" || contentData?.content?.type === "quiz") && (
            <Button
              onClick={onNext}
              disabled={!canGoNext}
              className="flex items-center gap-2"
            >
              {isLastItem ? "Finish" : "Next"}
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
          )}
        </div>
      )}
    </div>
  );
}
