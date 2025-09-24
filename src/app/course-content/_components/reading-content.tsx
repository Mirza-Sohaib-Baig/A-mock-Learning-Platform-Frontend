"use client";

import { Button } from "@/components/ui/button";
import { FocusModeButton } from "@/components/ui/focus-mode-button";
import { ProgressCalculations } from "@/services/scorm-progress-api";
import { BookOpen, Clock, Eye } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useFocusMode } from "../_contexts/focus-mode-context";
import { useProgress } from "../_contexts/progress-context";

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

  // Progress tracking
  const {
    trackReadingProgress,
    initializeSession,
    updateSessionProgress,
    currentScormSession,
    isSessionActive
  } = useProgress();

  // Reading progress tracking state
  const contentRef = useRef<HTMLDivElement>(null);
  const progressTrackingRef = useRef<{
    startTime: number;
    lastScrollUpdate: number;
    totalReadingTime: number;
    maxScrollReached: number;
    sessionStarted: boolean;
  }>({
    startTime: 0,
    lastScrollUpdate: 0,
    totalReadingTime: 0,
    maxScrollReached: 0,
    sessionStarted: false
  });

  // Generate content ID if not provided
  const effectiveContentId = contentId || `reading_${lessonSlug || 'unknown'}_${title.replace(/\s+/g, '_').toLowerCase()}`;
  
  // Generate SCO ID for SCORM session
  const scoId = lessonSlug ? ProgressCalculations.generateScoId(courseId, lessonSlug, 'reading', effectiveContentId) : `sco_reading_${effectiveContentId}`;

  // Initialize SCORM session when component mounts
  useEffect(() => {
    const initSession = async () => {
      if (courseId && lessonSlug) {
        // Always start tracking for this reading content
        progressTrackingRef.current.sessionStarted = true;
        progressTrackingRef.current.startTime = Date.now();
        progressTrackingRef.current.maxScrollReached = 0; // Reset progress for new content
        
        // Try to initialize SCORM session only if not already active
        if (!isSessionActive) {
          try {
            console.log('Initializing SCORM session for reading:', scoId);
            const session = await initializeSession(courseId, scoId, lessonSlug, moduleSlug);
            
            if (session) {
              console.log('SCORM session initialized successfully for reading');
            } else {
              console.log('SCORM session initialization failed, but continuing with local tracking');
            }
          } catch (error) {
            console.error('Failed to initialize SCORM session for reading:', error);
            console.log('Continuing with local tracking despite SCORM session failure');
          }
        } else {
          console.log('SCORM session already active, continuing with local tracking');
        }
      }
    };

    initSession();
  }, [courseId, lessonSlug, scoId, initializeSession, isSessionActive]);

  // Calculate scroll progress
  const calculateScrollProgress = (): number => {
    const element = contentRef.current;
    if (!element) return 0;

    const scrollTop = element.scrollTop;
    const scrollHeight = element.scrollHeight;
    const clientHeight = element.clientHeight;

    if (scrollHeight <= clientHeight) return 100; // Content fits in viewport

    const scrollProgress = (scrollTop / (scrollHeight - clientHeight)) * 100;
    return Math.min(Math.max(scrollProgress, 0), 100);
  };

  // Handle scroll events for progress tracking
  const handleScroll = () => {
    if (!progressTrackingRef.current.sessionStarted) return;

    const scrollProgress = calculateScrollProgress();
    const now = Date.now();
    const timeSpent = Math.floor((now - progressTrackingRef.current.startTime) / 1000);

    // Update max scroll reached
    if (scrollProgress > progressTrackingRef.current.maxScrollReached) {
      progressTrackingRef.current.maxScrollReached = scrollProgress;
    }

    // Update progress every 5 seconds or on significant scroll milestones
    const timeSinceLastUpdate = now - progressTrackingRef.current.lastScrollUpdate;
    const significantScrollMilestone = scrollProgress >= 25 && scrollProgress % 25 === 0; // 25%, 50%, 75%, 100%

    if (timeSinceLastUpdate >= 5000 || significantScrollMilestone) {
      trackReadingProgress(
        effectiveContentId, 
        progressTrackingRef.current.maxScrollReached, 
        timeSpent,
        moduleSlug,
        title
      );
      progressTrackingRef.current.lastScrollUpdate = now;

      console.log('Reading progress updated:', {
        contentId: effectiveContentId,
        moduleSlug,
        lessonSlug,
        lessonTitle: title,
        scrollProgress: progressTrackingRef.current.maxScrollReached,
        timeSpent,
        completed: progressTrackingRef.current.maxScrollReached >= 100 || (progressTrackingRef.current.maxScrollReached >= 95 && timeSpent >= 15)
      });
    }
  };

  // Setup scroll event listener
  useEffect(() => {
    const element = contentRef.current;
    if (!element) return;

    element.addEventListener('scroll', handleScroll);
    
    // Initial progress update when content loads
    setTimeout(() => {
      if (progressTrackingRef.current.sessionStarted) {
        trackReadingProgress(effectiveContentId, 0, 0, moduleSlug, title);
        progressTrackingRef.current.lastScrollUpdate = Date.now();
      }
    }, 1000);

    return () => {
      element.removeEventListener('scroll', handleScroll);
    };
  }, [effectiveContentId]);

  // Handle visibility change to track reading time more accurately
  useEffect(() => {
    const handleVisibilityChange = () => {
      const now = Date.now();
      
      if (document.hidden) {
        // Page became hidden, pause time tracking
        if (progressTrackingRef.current.startTime > 0) {
          progressTrackingRef.current.totalReadingTime += (now - progressTrackingRef.current.startTime) / 1000;
        }
      } else {
        // Page became visible, resume time tracking
        progressTrackingRef.current.startTime = now;
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  // Auto-complete when user reaches end and has spent minimum time
  useEffect(() => {
    const checkAutoComplete = () => {
      if (!progressTrackingRef.current.sessionStarted) return;

      const now = Date.now();
      const totalTimeSpent = progressTrackingRef.current.totalReadingTime + 
        (progressTrackingRef.current.startTime > 0 ? (now - progressTrackingRef.current.startTime) / 1000 : 0);
      
      const minimumReadingTime = estimatedReadingTime * 60 * 0.3; // 30% of estimated time
      const scrolledToEnd = progressTrackingRef.current.maxScrollReached >= 95;

      if (scrolledToEnd && totalTimeSpent >= minimumReadingTime) {
        trackReadingProgress(effectiveContentId, 100, Math.floor(totalTimeSpent));
        console.log('Reading auto-completed:', {
          scrollProgress: 100,
          timeSpent: totalTimeSpent,
          completed: true
        });
      }
    };

    const interval = setInterval(checkAutoComplete, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [effectiveContentId, estimatedReadingTime]);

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

      {/* Progress indicator */}
      {progressTrackingRef.current.sessionStarted && (
        <div className="px-6 py-2 bg-gray-50 border-t">
          <div className="flex items-center justify-between text-sm text-gray-600">
            <span>Reading Progress</span>
            <span>{Math.round(progressTrackingRef.current.maxScrollReached)}% completed</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progressTrackingRef.current.maxScrollReached}%` }}
            />
          </div>
        </div>
      )}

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
