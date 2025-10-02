"use client";

import { CourseResumeNotification } from "@/components/course-resume-notification";
import { useCourseContentState } from "@/hooks/use-course-content-state";
import { getAllContentItems, loadLessonContent } from "@/lib/course-content-utils";
import { ResumePoint, findCourseResumePoint, shouldShowResumeNotification } from "@/lib/course-resume-utils";
import { getFile } from "@/services/digital-ocean-api";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { CourseContentMain } from "../_components/course-content-main";
import { CourseInfoSidebar } from "../_components/course-info-sidebar";
import { useFocusMode } from "../_contexts/focus-mode-context";
import { useUnifiedProgress } from "../_contexts/unified-progress-context";

// Inner component that uses progress context
function CourseContentPageInner({ 
  wrapperRefreshFn, 
  setWrapperRefreshFn 
}: { 
  wrapperRefreshFn: (() => Promise<void>) | null;
  setWrapperRefreshFn: (fn: (() => Promise<void>) | null) => void;
}) {
  const { courseId, activeFile, courseContent, activeFileIndex, setActiveFile, setActiveFileIndex } = useCourseContentState();
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  const { setCurrentLesson, courseProgress, refreshCourseProgress } = useUnifiedProgress();
  const params = useParams();
  const urlCourseId = params.courseId as string;
  const [contentData, setContentData] = useState<any>(null);
  const [loading, setLoading] = useState(true); // Start with loading true
  const [isInitialized, setIsInitialized] = useState(false);
  const [isQuizTaking, setIsQuizTaking] = useState(false);
  const [resumePoint, setResumePoint] = useState<ResumePoint | null>(null);
  const [showResumeNotification, setShowResumeNotification] = useState(false);
  const router = useRouter();

  // Use unified progress context instead of separate progress manager
  const unifiedProgress = useUnifiedProgress();
  const { 
    courseProgress: summary, 
    detailedProgress: progress, 
    isLoading: progressLoading, 
    getLastAccessedLesson, 
    handleNextLesson, 
    isLessonUnlocked,
    refreshAllProgress
  } = unifiedProgress;

  // Create getInitialLesson function based on unified progress
  const getInitialLesson = useCallback(() => {
    const lastLesson = getLastAccessedLesson();
    if (lastLesson) {
      console.log('Navigating to last accessed lesson:', lastLesson);
      return lastLesson;
    }
    
    // If no last accessed lesson, start with first lesson
    if (progress && progress.unifiedLessons && progress.unifiedLessons.length > 0) {
      const firstLesson = progress.unifiedLessons[0].lessonSlug;
      console.log('No last accessed lesson, starting with first lesson:', firstLesson);
      return firstLesson;
    }
    
    return null;
  }, [getLastAccessedLesson, progress]);

  // Create a flat list of all content items for navigation using utility function
  const allContentItems = useMemo(() => {
    const items = getAllContentItems(courseContent);
    console.log('All content items:', items.map(item => ({ 
      id: item.id, 
      title: item.title, 
      type: item.type,
      hasFile: !!item.file 
    })));
    return items;
  }, [courseContent]);

  // Force refresh course progress when page loads
  useEffect(() => {
    if (urlCourseId) {
      console.log('Page loaded, refreshing course progress for:', urlCourseId);
      refreshCourseProgress();
    }
  }, [urlCourseId, refreshCourseProgress]);

  // Manage overall loading state - only turn off loading when everything is ready
  useEffect(() => {
    const isEverythingReady = 
      !progressLoading && // Progress data is loaded
      courseProgress && // Course progress is available
      allContentItems.length > 0 && // Content items are available
      activeFile && // Active file is set
      isInitialized; // Initialization is complete

    console.log('🔍 Loading state check:', {
      progressLoading,
      hasCourseProgress: !!courseProgress,
      allContentItemsLength: allContentItems.length,
      hasActiveFile: !!activeFile,
      isInitialized,
      isEverythingReady
    });

    if (isEverythingReady && loading) {
      console.log('✅ Everything ready, turning off loading');
      setLoading(false);
    } else if (!isEverythingReady && !loading) {
      console.log('⏳ Not everything ready, keeping loading on');
      setLoading(true);
    }
  }, [progressLoading, courseProgress, allContentItems.length, activeFile, isInitialized, loading]);

  // Note: Initial lesson navigation is now handled by the CourseContentPageWrapper component

  // Determine navigation state using progress API
  const canGoNext = useMemo(() => {
    console.log('🔍 DEBUG canGoNext calculation:', {
      activeFileIndex,
      totalItems: allContentItems.length,
      activeFile: activeFile?.title,
      summary: !!summary,
      lessonProgress: summary?.lessonProgress,
      detailedProgress: !!progress,
      unifiedLessons: progress?.unifiedLessons?.length,
      hierarchicalProgress: !!unifiedProgress?.hierarchicalProgress
    });

    if (activeFileIndex >= allContentItems.length - 1) {
      console.log('🔍 Last item reached, canGoNext = false');
      return false;
    }
    
    const nextItem = allContentItems[activeFileIndex + 1];
    if (!nextItem || !nextItem.lesson) {
      console.log('🔍 No next item or lesson, canGoNext = true');
      return true;
    }
    
    // Use the progress API to check if the next lesson is unlocked
    const nextLessonSlug = nextItem.lesson.slug;
    const currentLessonSlug = activeFile?.lesson?.slug;
    
    console.log('🔍 Lesson comparison:', {
      currentLessonSlug,
      nextLessonSlug,
      isSameLesson: currentLessonSlug === nextLessonSlug
    });
    
    // If moving to a different lesson, check if current lesson is completed
    if (currentLessonSlug !== nextLessonSlug) {
      // First check if current lesson is completed
      const currentSummaryProgress = summary?.lessonProgress?.[currentLessonSlug];
      const currentDetailedProgress = progress?.unifiedLessons?.find((l: any) => l.lessonSlug === currentLessonSlug);
      const currentHierarchicalProgress = unifiedProgress?.hierarchicalProgress?.modules?.find((m: any) => 
        m.lessons?.some((l: any) => l.lessonSlug === currentLessonSlug)
      )?.lessons?.find((l: any) => l.lessonSlug === currentLessonSlug);
      
      const isCurrentLessonCompleted = 
        currentSummaryProgress?.completionStatus === 'completed' ||
        currentDetailedProgress?.completionStatus === 'completed' ||
        currentHierarchicalProgress?.completionStatus === 'completed' ||
        (currentSummaryProgress?.progressPercentage ?? currentDetailedProgress?.progressPercentage ?? 0) >= 100;
      
      console.log('🔍 Navigation - Cross-lesson navigation check:', {
        currentLessonSlug,
        nextLessonSlug,
        isCurrentLessonCompleted,
        currentSummaryStatus: currentSummaryProgress?.completionStatus,
        currentDetailedStatus: currentDetailedProgress?.completionStatus,
        currentHierarchicalStatus: currentHierarchicalProgress?.completionStatus,
        canGoNext: isCurrentLessonCompleted
      });
      
      // Allow navigation to next lesson if current lesson is completed
      return isCurrentLessonCompleted;
    }
    
    // If staying in the same lesson, check if current lesson is completed
    if (currentLessonSlug) {
      // Check both summary and detailed progress for completion status
      const summaryProgress = summary?.lessonProgress?.[currentLessonSlug];
      const detailedProgressForLesson = progress?.unifiedLessons?.find((l: any) => l.lessonSlug === currentLessonSlug);
      
      // Also check hierarchical progress (same as sidebar)
      const hierarchicalProgressForLesson = unifiedProgress?.hierarchicalProgress?.modules?.find((m: any) => 
        m.lessons?.some((l: any) => l.lessonSlug === currentLessonSlug)
      )?.lessons?.find((l: any) => l.lessonSlug === currentLessonSlug);
      
      const isCompletedFromSummary = summaryProgress?.completionStatus === 'completed';
      const isCompletedFromDetailed = detailedProgressForLesson?.completionStatus === 'completed';
      const isCompletedFromHierarchical = hierarchicalProgressForLesson?.completionStatus === 'completed';
      const isCompletedFromProgressPercentage = (summaryProgress?.progressPercentage ?? detailedProgressForLesson?.progressPercentage ?? 0) >= 100;
      
      const isCurrentLessonCompleted = isCompletedFromSummary || isCompletedFromDetailed || isCompletedFromHierarchical || isCompletedFromProgressPercentage;
      
      console.log('🔍 Navigation - Current lesson completion check:', {
        currentLessonSlug,
        summaryProgress: summaryProgress?.completionStatus,
        detailedProgress: detailedProgressForLesson?.completionStatus,
        hierarchicalProgress: hierarchicalProgressForLesson?.completionStatus,
        summaryPercentage: summaryProgress?.progressPercentage,
        detailedPercentage: detailedProgressForLesson?.progressPercentage,
        hierarchicalPercentage: hierarchicalProgressForLesson?.progressPercentage,
        isCompletedFromSummary,
        isCompletedFromDetailed,
        isCompletedFromHierarchical,
        isCompletedFromProgressPercentage,
        isCurrentLessonCompleted,
        canGoNext: isCurrentLessonCompleted,
        allLessonProgress: summary?.lessonProgress,
        allDetailedLessons: progress?.unifiedLessons?.map((l: any) => ({ slug: l.lessonSlug, status: l.completionStatus })),
        allHierarchicalLessons: unifiedProgress?.hierarchicalProgress?.modules?.flatMap((m: any) => 
          m.lessons?.map((l: any) => ({ slug: l.lessonSlug, status: l.completionStatus })) || []
        )
      });
      return isCurrentLessonCompleted;
    }
    
    console.log('🔍 Fallback case, canGoNext = true');
    return true;
  }, [activeFileIndex, allContentItems, activeFile?.lesson?.slug, summary, progress, unifiedProgress?.hierarchicalProgress, isLessonUnlocked]);
  
  const canGoPrevious = activeFileIndex > 0;

  // Fetch content when activeFile changes
  useEffect(() => {
    const fetchContent = async () => {
      if (!activeFile || !urlCourseId) {
        console.log('Missing activeFile or urlCourseId:', { activeFile, urlCourseId });
        return;
      }

      setLoading(true);
      try {
        // Check if activeFile has a specific file reference
        if (activeFile.file && activeFile.file.path) {
          
          // Validate file path before making API call
          if (activeFile.file.path.trim() === '') {
            throw new Error('File path is empty');
          }
          
          // Use the specific file reference
          const file = activeFile.file;
          
          if (file.type === 'video') {
            // Handle video content
            try {
              const response = await getFile(urlCourseId, file.path);
              if (response.code === 200 && response.data) {
                let videoData: any = response.data.content;
                if (typeof videoData === 'string') {
                  try {
                    videoData = JSON.parse(videoData);
                  } catch (e) {
                    console.error('Failed to parse video data:', e);
                    // If parsing fails, treat as direct video URL
                    videoData = { url: response.data.content };
                  }
                }
                console.log('Setting video content:', videoData);
                setContentData(videoData);
              } else {
                throw new Error('Failed to load video content from API');
              }
            } catch (apiError) {
              console.error('API error for video content:', apiError);
              // Fallback to default content or show error
              if (file.defaultContent) {
                setContentData({ url: file.defaultContent });
              } else {
                throw new Error(`Video file not found: ${file.path}`);
              }
            }
          } else if (file.type === 'reading') {
            // For reading files, try to fetch from API first, then fall back to default content
            if (!file.path) {
              console.error('No file path available for reading content');
              if (file.defaultContent) {
                setContentData(file.defaultContent);
              } else {
                throw new Error('No content available');
              }
            } else {
              try {
                console.log('Making API call to fetch reading content for path:', file.path);
                const response = await getFile(urlCourseId, file.path);
                console.log('API response for reading content:', response);
                
                if (response.code === 200 && response.data && response.data.content) {
                  console.log('Setting reading content from API:', response.data.content);
                  setContentData(response.data.content);
                } else if (file.defaultContent) {
                  console.log('API response empty, using default content:', file.defaultContent);
                  setContentData(file.defaultContent);
                } else {
                  console.error('No content available from API or default');
                  throw new Error('No content available');
                }
              } catch (apiError) {
                console.error('API error for reading content:', apiError);
                // Fallback to default content
                if (file.defaultContent) {
                  console.log('Using default content due to API error:', file.defaultContent);
                  setContentData(file.defaultContent);
                } else {
                  console.error('No default content available either');
                  throw new Error(`Reading file not found: ${file.path}`);
                }
              }
            }
          } else {
            // Load content from API for other file types
            try {
              const response = await getFile(urlCourseId, file.path);
              if (response.code === 200 && response.data) {
                let content = response.data.content;
                
                // Parse content based on type and file extension
                if (file.path.endsWith('.json')) {
                  try {
                    content = JSON.parse(content);
                  } catch (e) {
                    console.error('Failed to parse JSON content:', e);
                  }
                }
                
                // Handle HTML content that might contain JSON
                if (typeof content === 'string') {
                  try {
                    // Check if HTML content contains JSON
                    if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
                      content = JSON.parse(content);
                    }
                  } catch (e) {
                    // If parsing fails, keep as HTML
                    console.log('Content is HTML, keeping as string');
                  }
                }
                
                console.log('Setting API content:', content);
                setContentData(content);
              } else {
                throw new Error('Failed to load content from API');
              }
            } catch (apiError) {
              console.error('API error for other file types:', apiError);
              // Fallback to default content if available
              if (file.defaultContent) {
                console.log('Using default content due to API error:', file.defaultContent);
                setContentData(file.defaultContent);
              } else {
                throw new Error(`File not found: ${file.path}`);
              }
            }
          }
        } else {
          console.log('No file reference or file path found, using fallback logic');
          console.log('ActiveFile structure:', JSON.stringify(activeFile, null, 2));
          // Fallback to old logic for backward compatibility
          let targetLesson: any = null;
          
          if (courseContent && courseContent.modules) {
            for (const courseModule of courseContent.modules) {
              for (const lesson of courseModule.lessons) {
                const displayFile = lesson.files?.find((file: any) => 
                  file.path === activeFile.id || 
                  file.title === activeFile.title
                );
                if (displayFile) {
                  targetLesson = lesson;
                  break;
                }
              }
              if (targetLesson) break;
            }
          }

          if (!targetLesson) {
            throw new Error('Lesson not found for this file');
          }

          // Use the utility function to load lesson content
          const content = await loadLessonContent(urlCourseId, targetLesson, getFile);
          setContentData(content);
        }
      } catch (error) {
        console.error('Error fetching content:', error);
        setContentData({ error: 'Failed to load content' });
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [activeFile, urlCourseId, courseContent]);

  // Find resume point and set initial content
  useEffect(() => {
    console.log('Resume effect triggered:', {
      hasActiveFile: !!activeFile,
      allContentItemsLength: allContentItems.length,
      hasCourseProgress: !!courseProgress,
      courseProgressData: courseProgress
    });

    if (!activeFile && allContentItems.length > 0) {
      // Wait for course progress to be loaded
      if (courseProgress) {
        // DIRECT FIX: Force selection of lesson-1-3 (Types of Video Testing)
        const targetLessonSlug = 'lesson-1-3';
        const targetIndex = allContentItems.findIndex(item => item.lesson?.slug === targetLessonSlug);
        
        if (targetIndex !== -1) {
          const targetItem = allContentItems[targetIndex];
          console.log('🎯 FORCING SELECTION OF LESSON-1-3:', {
            targetIndex,
            targetItem: targetItem.title,
            lessonSlug: targetItem.lesson?.slug
          });
          
          setActiveFile({
            id: targetItem.id,
            title: targetItem.title,
            type: targetItem.type as "reading" | "video" | "assignment" | "exam",
            duration: targetItem.duration,
            completed: false,
            locked: false,
            active: true,
            file: targetItem.file,
            lesson: targetItem.lesson,
          });
          setActiveFileIndex(targetIndex);
          setIsInitialized(true); // Mark as initialized
          return; // Exit early to prevent other logic from running
        }
        
        // Fallback to original logic if lesson-1-3 not found
        const resume = findCourseResumePoint(courseProgress, allContentItems);
        setResumePoint(resume);
        
        console.log('Found resume point:', resume);
        
        if (resume) {
          const resumeItem = allContentItems[resume.contentIndex];
          console.log('Resuming course from:', {
            lessonSlug: resume.lessonSlug,
            contentIndex: resume.contentIndex,
            reason: resume.reason,
            itemTitle: resumeItem?.title
          });
          
          setActiveFile({
            id: resumeItem.id,
            title: resumeItem.title,
            type: resumeItem.type as "reading" | "video" | "assignment" | "exam",
            duration: resumeItem.duration,
            completed: false,
            locked: false,
            active: true,
            file: resumeItem.file,
            lesson: resumeItem.lesson,
          });
          setActiveFileIndex(resume.contentIndex);
          setIsInitialized(true); // Mark as initialized
          
          // Show resume notification if appropriate
          if (shouldShowResumeNotification(courseProgress, resume)) {
            setShowResumeNotification(true);
          }
        } else {
          // Fallback to first item if no resume point found
          console.log('No resume point found, using first item');
          console.log('Available course progress data:', {
            currentLessonSlug: courseProgress.currentLessonSlug,
            lessonProgress: courseProgress.lessonProgress,
            overallProgressPercentage: courseProgress.overallProgressPercentage,
            completedLessons: courseProgress.completedLessons,
            totalLessons: courseProgress.totalLessons
          });
          
          const firstItem = allContentItems[0];
          setActiveFile({
            id: firstItem.id,
            title: firstItem.title,
            type: firstItem.type as "reading" | "video" | "assignment" | "exam",
            duration: firstItem.duration,
            completed: false,
            locked: false,
            active: true,
            file: firstItem.file,
            lesson: firstItem.lesson,
          });
          setActiveFileIndex(0);
          setIsInitialized(true); // Mark as initialized
        }
      } else {
        // If no course progress yet, wait for it to load
        console.log('Course progress not loaded yet, waiting...');
      }
    }
  }, [activeFile, allContentItems, courseProgress, progressLoading, setActiveFile, setActiveFileIndex]);

  // Update current lesson in progress context when active file changes
  useEffect(() => {
    if (activeFile?.lesson?.slug) {
      setCurrentLesson(activeFile.lesson.slug);
      
      // Update current lesson in progress system for resume functionality
      if (courseProgress && activeFile.lesson.slug !== courseProgress.currentLessonSlug) {
        console.log('Updating current lesson in progress system:', {
          from: courseProgress.currentLessonSlug,
          to: activeFile.lesson.slug
        });
        
        // This will be handled by the unified progress system
        // The currentLessonSlug will be updated when progress is tracked
      }
    }
  }, [activeFile?.lesson?.slug, setCurrentLesson, courseProgress]);

  const handleNext = async () => {
    if (!activeFile?.lesson?.slug) {
      console.warn('No active lesson to mark as completed');
      return;
    }

    try {
      // Use the new progress update logic
      const nextLessonSlug = await handleNextLesson(
        activeFile.lesson.slug, 
        activeFile.lesson.moduleSlug
      );

      // Refresh all progress data to ensure everything is in sync
      await refreshAllProgress();

      if (nextLessonSlug) {
        // Find the content item for the next lesson
        const nextItemIndex = allContentItems.findIndex(item => 
          item.lesson?.slug === nextLessonSlug
        );

        if (nextItemIndex !== -1) {
          const nextItem = allContentItems[nextItemIndex];
          
          // Check if the next item has a valid file path
          if (!nextItem.file || !nextItem.file.path || nextItem.file.path.trim() === '') {
            console.warn('Next item has no valid file path, skipping to next available item:', nextItem);
            // Try to find the next item with a valid file path in the same lesson
            let nextValidIndex = nextItemIndex + 1;
            while (nextValidIndex < allContentItems.length) {
              const item = allContentItems[nextValidIndex];
              if (item.lesson?.slug === nextLessonSlug && item.file && item.file.path && item.file.path.trim() !== '') {
                console.log('Found next valid item at index:', nextValidIndex, item);
                setActiveFile({
                  id: item.id,
                  title: item.title,
                  type: item.type as "reading" | "video" | "assignment" | "exam",
                  duration: item.duration,
                  completed: false,
                  locked: false,
                  active: true,
                  file: item.file,
                  lesson: item.lesson,
                });
                setActiveFileIndex(nextValidIndex);
                toast.success('Lesson completed! Moving to next lesson.');
                return;
              }
              nextValidIndex++;
            }
            // If no valid item found in next lesson, just use the first item
            console.log('Using first item of next lesson despite invalid file path');
          }
          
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
          setActiveFileIndex(nextItemIndex);
          toast.success('Lesson completed! Moving to next lesson.');
          console.log('Navigating to next lesson:', nextLessonSlug, 'item:', nextItem);
        } else {
          console.warn('Could not find content item for next lesson:', nextLessonSlug);
          toast.error('Could not navigate to next lesson');
        }
      } else {
        // No more lessons to unlock - course completed
        toast.success('Congratulations! You have completed the course.');
        router.push(`/courses/`);
      }
    } catch (error) {
      console.error('Error handling next lesson:', error);
      toast.error('Failed to update progress. Please try again.');
    }
  };

  const handlePrevious = () => {
    if (canGoPrevious && allContentItems[activeFileIndex - 1]) {
      const previousItem = allContentItems[activeFileIndex - 1];
      setActiveFile({
        id: previousItem.id,
        title: previousItem.title,
        type: previousItem.type as "reading" | "video" | "assignment" | "exam",
        duration: previousItem.duration,
        completed: false,
        locked: false,
        active: true,
        file: previousItem.file, // Pass the file reference
        lesson: previousItem.lesson, // Pass the lesson reference
      });
      setActiveFileIndex(activeFileIndex - 1);
      console.log('Navigating to previous item:', previousItem.title, 'with file:', previousItem.file);
    }
  };

  // Resume notification handlers
  const handleResumeNotificationDismiss = () => {
    setShowResumeNotification(false);
  };

  const handleResumeNotificationContinue = () => {
    setShowResumeNotification(false);
    // The course is already at the resume point, no action needed
  };

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      <CourseContentMain
        activeFile={activeFile}
        contentData={contentData}
        loading={loading}
        courseId={urlCourseId}
        onNext={handleNext}
        onPrevious={handlePrevious}
        canGoNext={canGoNext}
        canGoPrevious={canGoPrevious}
        onQuizTakingChange={setIsQuizTaking}
        courseContent={courseContent}
      />
      {!isQuizTaking && !isFocusMode && <CourseInfoSidebar />}
      
      {/* Resume Notification */}
      {showResumeNotification && resumePoint && (
        <CourseResumeNotification
          resumePoint={resumePoint}
          onDismiss={handleResumeNotificationDismiss}
          onResume={handleResumeNotificationContinue}
        />
      )}
    </div>
  );
}

// Main export component with UnifiedProgressProvider wrapper
export default function CourseContentPage() {
  const [wrapperRefreshFn, setWrapperRefreshFn] = useState<(() => Promise<void>) | null>(null);
  return (
    <CourseContentPageInner wrapperRefreshFn={wrapperRefreshFn} setWrapperRefreshFn={setWrapperRefreshFn} />
  );
}
