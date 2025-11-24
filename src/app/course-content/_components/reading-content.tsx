"use client";

import { Button } from "@/components/ui/button";
import { FocusModeButton } from "@/components/ui/focus-mode-button";
import { useCourseContentState } from "@/hooks/use-course-content-state";
import { BookOpen, Clock, Eye } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useFocusMode } from "../_contexts/focus-mode-context";
import {
  useLessonProgressTracking,
  useUnifiedProgress,
} from "../_contexts/unified-progress-context";

interface ReadingContentProps {
  title: string;
  content: string | any;
  onNext?: () => void;
  onPrevious?: () => void;
  canGoNext?: boolean;
  canGoPrevious?: boolean;
  lessonSlug?: string;
  moduleSlug?: string;
  contentId?: string;
  estimatedReadingTime?: number; // in minutes
}

export function ReadingContent({
  title,
  content,
  onNext,
  onPrevious,
  canGoNext = false,
  canGoPrevious = false,
  lessonSlug,
  moduleSlug,
  contentId,
  estimatedReadingTime = 5,
}: ReadingContentProps) {
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  const params = useParams();
  const courseId = params.courseId as string;
  const { activeFileIndex, setActiveFileIndex, setActiveFile, courseContent } =
    useCourseContentState();

  // Unified progress tracking
  const {
    setCurrentLesson,
    refreshCourseProgress,
    refreshDetailedProgress,
    detailedProgress,
    courseProgress,
    trackFileCompletion,
  } = useUnifiedProgress();
  const { markAsStarted, updateProgress, markAsCompleted } =
    useLessonProgressTracking(
      courseId,
      lessonSlug || "",
      moduleSlug || "default-module" // Fallback to default-module if not provided
    );

  // Simple progress tracking state
  const contentRef = useRef<HTMLDivElement>(null);
  const progressTrackingRef = useRef<{
    startTime: number;
    sessionStarted: boolean;
  }>({
    startTime: 0,
    sessionStarted: false,
  });

  // Generate content ID if not provided
  const effectiveContentId =
    contentId ||
    `reading_${lessonSlug || "unknown"}_${title
      .replace(/\s+/g, "_")
      .toLowerCase()}`;

  // Track if we've already initialized this lesson to prevent infinite loops
  const initializedLessonsRef = useRef<Set<string>>(new Set());

  // Initialize lesson tracking when component mounts
  useEffect(() => {
    if (!courseId || !lessonSlug) return;

    // Create a unique key for this course+lesson combination
    const lessonKey = `${courseId}:${lessonSlug}`;
    
    // Skip if we've already initialized this lesson
    if (initializedLessonsRef.current.has(lessonKey)) {
      console.log("⏭️ Already initialized lesson:", lessonSlug, "- skipping");
      return;
    }

    console.log(
      "Lesson navigation detected, initializing progress tracking for:",
      lessonSlug
    );
    
    // Mark as initialized immediately to prevent re-runs
    initializedLessonsRef.current.add(lessonKey);
    
    setCurrentLesson(lessonSlug);
    progressTrackingRef.current.sessionStarted = true;
    progressTrackingRef.current.startTime = Date.now();

    // Check completion status from summary API (courseProgress) first, as it's the source of truth
    let completionStatus:
      | "not_started"
      | "in_progress"
      | "completed"
      | undefined = undefined;

    if (courseProgress?.lessonProgress?.[lessonSlug]) {
      completionStatus =
        courseProgress.lessonProgress[lessonSlug].completionStatus;
      console.log("📊 Lesson status from summary API:", {
        lessonSlug,
        completionStatus,
        lastAccessed: courseProgress.lessonProgress[lessonSlug].lastAccessed,
        progressPercentage:
          courseProgress.lessonProgress[lessonSlug].progressPercentage,
      });
    } else {
      console.log(
        "📊 Lesson not found in summary API, checking detailed progress"
      );
      // Fallback to detailed progress if not in summary
      const lessonProgress = detailedProgress?.unifiedLessons?.find(
        (l: any) => l.lessonSlug === lessonSlug
      );
      completionStatus = lessonProgress?.completionStatus;
    }

    const shouldMarkAsStarted =
      !completionStatus || completionStatus === "not_started";

    console.log("📊 Final lesson status check:", {
      lessonSlug,
      completionStatus,
      shouldMarkAsStarted,
    });

    // Only call update API if lesson hasn't been started yet
    // Never send a downgrade: if already completed/in_progress, do not send 'in_progress' 1%
    if (shouldMarkAsStarted) {
      console.log("📤 Marking lesson as started:", lessonSlug);
      markAsStarted().catch((error) => {
        // If update fails, remove from initialized set so we can retry
        console.error("Failed to mark lesson as started:", error);
        initializedLessonsRef.current.delete(lessonKey);
      });
    } else {
      console.log(
        "⏭️  Lesson already " +
          completionStatus +
          ", skipping update API call"
      );
    }
  }, [
    courseId,
    lessonSlug,
    setCurrentLesson,
    markAsStarted,
    // Remove courseProgress and detailedProgress from dependencies to prevent infinite loops
    // They're only used for checking status, not for triggering the effect
  ]);

  // Clear initialized lessons when courseId changes (switching courses)
  useEffect(() => {
    initializedLessonsRef.current.clear();
  }, [courseId]);

  // Handle Next button click - delegate to parent (parent will handle file completion tracking)
  const handleNext = () => {
    console.log(
      "📤 Reading content - Next button clicked, delegating to parent handler"
    );

    // Calculate time spent for logging
    if (progressTrackingRef.current.sessionStarted) {
      const timeSpent = Math.floor(
        (Date.now() - progressTrackingRef.current.startTime) / 1000
      );
      console.log("⏱️ Reading session info:", {
        lessonSlug,
        timeSpent,
        contentId: effectiveContentId,
      });
    }

    // Delegate to the parent's onNext handler for navigation and file completion tracking
    if (onNext) {
      console.log("✅ Calling parent onNext handler for navigation");
      onNext();
    } else {
      console.warn("⚠️ No onNext handler available");
    }
  };

  // Process content for display
  const processContent = (rawContent: any): string => {
    if (typeof rawContent === "string") {
      return rawContent;
    }

    if (rawContent?.content) {
      return typeof rawContent.content === "string"
        ? rawContent.content
        : JSON.stringify(rawContent.content, null, 2);
    }

    if (rawContent?.html) {
      return rawContent.html;
    }

    return JSON.stringify(rawContent, null, 2);
  };

  const displayContent = processContent(content);
  const isHtmlContent =
    displayContent.includes("<") && displayContent.includes(">");

  // Estimate reading time based on content length
  const estimateReadingTime = (text: string): number => {
    const wordsPerMinute = 200; // Average reading speed
    const wordCount = text.split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
  };

  const calculatedReadingTime = estimateReadingTime(
    displayContent.replace(/<[^>]*>/g, "")
  ); // Remove HTML tags for word count

  return (
    <div className="flex-1 bg-white flex flex-col h-full">
      {/* Header */}
      <div className="flex justify-between items-center p-6 pb-0 flex-shrink-0">
        <div className="flex-1">
          <h2 className="text-[22px] font-bold text-black leading-normal mb-4">
            {title}
          </h2>

          {/* Reading metadata */}
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                {calculatedReadingTime} min read
              </span>
            </div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Article</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">Reading Material</span>
            </div>
          </div>
        </div>
        <FocusModeButton />
      </div>

      {/* Reading Content */}
      <div ref={contentRef} className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-4xl mx-auto">
          <div className="prose prose-lg max-w-none">
            {isHtmlContent ? (
              <div
                className="text-gray-800 leading-relaxed"
                dangerouslySetInnerHTML={{ __html: displayContent }}
              />
            ) : (
              <div className="text-gray-800 leading-relaxed whitespace-pre-wrap">
                {displayContent}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Buttons */}
      {(onNext || onPrevious) && (
        <div className="bg-white border-t border-gray-100 px-6 py-6">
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
              className="w-[100px] h-[30px] bg-[#0C5FED] rounded-[5px] text-xs font-medium text-white disabled:opacity-50 disabled:bg-gray-400"
              onClick={handleNext}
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
