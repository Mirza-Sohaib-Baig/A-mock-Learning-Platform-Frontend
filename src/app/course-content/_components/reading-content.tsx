"use client";

import { Button } from "@/components/ui/button";
import { FocusModeButton } from "@/components/ui/focus-mode-button";
import { useCourseContentState } from "@/hooks/use-course-content-state";
import { getAllContentItems } from "@/lib/course-content-utils";
import { BookOpen, Clock, Eye } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useFocusMode } from "../_contexts/focus-mode-context";
import { useLessonProgressTracking, useUnifiedProgress } from "../_contexts/unified-progress-context";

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
  const { activeFileIndex, setActiveFileIndex, setActiveFile, courseContent } = useCourseContentState();

  // Unified progress tracking
  const { setCurrentLesson, refreshCourseProgress } = useUnifiedProgress();
  const { markAsStarted, updateProgress, markAsCompleted } = useLessonProgressTracking(courseId, lessonSlug || '', moduleSlug);

  // Simple progress tracking state
  const contentRef = useRef<HTMLDivElement>(null);
  const progressTrackingRef = useRef<{
    startTime: number;
    sessionStarted: boolean;
  }>({
    startTime: 0,
    sessionStarted: false
  });

  // Generate content ID if not provided
  const effectiveContentId = contentId || `reading_${lessonSlug || 'unknown'}_${title.replace(/\s+/g, '_').toLowerCase()}`;
  
  // Initialize lesson tracking when component mounts
  useEffect(() => {
      if (courseId && lessonSlug) {
      console.log('Lesson navigation detected, initializing progress tracking for:', lessonSlug);
      setCurrentLesson(lessonSlug);
        progressTrackingRef.current.sessionStarted = true;
        progressTrackingRef.current.startTime = Date.now();
      
      // Mark lesson as started
      markAsStarted();
    }
  }, [courseId, lessonSlug, setCurrentLesson, markAsStarted]);

  // Handle Next button click to mark as completed
  const handleNext = async () => {
    if (progressTrackingRef.current.sessionStarted) {
      const timeSpent = Math.floor((Date.now() - progressTrackingRef.current.startTime) / 1000);
      
      try {
        // Mark lesson as completed when Next is clicked
        await updateProgress(100, timeSpent);
        await markAsCompleted();
        
        console.log('Reading lesson completed via Next button:', {
        contentId: effectiveContentId,
        moduleSlug,
        lessonSlug,
        lessonTitle: title,
        timeSpent,
          completed: true
        });
        
        // Refresh course progress to update canGoNext logic
        await refreshCourseProgress();
        
        // Force navigation to next lesson by updating the state
        // This bypasses the canGoNext logic
        const allContentItems = getAllContentItems(courseContent);
        const nextIndex = activeFileIndex + 1;
        
        if (nextIndex < allContentItems.length) {
          const nextItem = allContentItems[nextIndex];
          
          console.log('Force navigating to next lesson:', {
            currentIndex: activeFileIndex,
            nextIndex,
            nextItem: nextItem.title,
            courseId
          });
          
          // Set the next active file
          setActiveFile({
            id: nextItem.id,
            title: nextItem.title,
            type: nextItem.type as "reading" | "video" | "assignment" | "exam",
            duration: nextItem.duration,
            completed: false,
            locked: false,
            active: true,
            file: nextItem.file,
            lesson: nextItem.lesson,
          });
          
          // Update the active file index
          setActiveFileIndex(nextIndex);
        } else {
          console.log('No more lessons available, staying on current lesson');
        }
        
      } catch (error) {
        console.error('Error updating progress:', error);
        // Fallback to original onNext
        if (onNext) {
          onNext();
        }
      }
    } else {
      // If no session started, just call onNext
      if (onNext) {
        onNext();
      }
    }
  };

  // Process content for display
  const processContent = (rawContent: any): string => {
    if (typeof rawContent === 'string') {
      return rawContent;
    }
    
    if (rawContent?.content) {
      return typeof rawContent.content === 'string' ? rawContent.content : JSON.stringify(rawContent.content, null, 2);
    }
    
    if (rawContent?.html) {
      return rawContent.html;
    }
    
    return JSON.stringify(rawContent, null, 2);
  };

  const displayContent = processContent(content);
  const isHtmlContent = displayContent.includes('<') && displayContent.includes('>');

  // Estimate reading time based on content length
  const estimateReadingTime = (text: string): number => {
    const wordsPerMinute = 200; // Average reading speed
    const wordCount = text.split(/\s+/).length;
    return Math.max(1, Math.ceil(wordCount / wordsPerMinute));
  };

  const calculatedReadingTime = estimateReadingTime(displayContent.replace(/<[^>]*>/g, '')); // Remove HTML tags for word count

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
              <span className="text-sm text-gray-600">
                Article
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-600">
                Reading Material
              </span>
            </div>
          </div>
        </div>
        <FocusModeButton />
      </div>

      {/* Reading Content */}
      <div 
        ref={contentRef}
        className="flex-1 overflow-y-auto px-6 py-6"
      >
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
              className="w-[100px] h-[30px] bg-[#0C5FED] rounded-[5px] text-xs font-medium text-white"
              onClick={handleNext}
            >
              Next
            </Button>
          </div>
        </div>
      )}

    </div>
  );
}
