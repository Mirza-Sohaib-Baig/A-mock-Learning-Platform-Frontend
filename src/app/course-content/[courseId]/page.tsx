"use client";

import { CourseResumeNotification } from "@/components/course-resume-notification";
import { useCourseContentState } from "@/hooks/use-course-content-state";
import { getAllContentItems, loadLessonContent } from "@/lib/course-content-utils";
import { findCourseResumePoint, ResumePoint, shouldShowResumeNotification } from "@/lib/course-resume-utils";
import { getFile } from "@/services/digital-ocean-api";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CourseContentMain } from "../_components/course-content-main";
import { CourseInfoSidebar } from "../_components/course-info-sidebar";
import { useFocusMode } from "../_contexts/focus-mode-context";
import { UnifiedProgressProvider, useUnifiedProgress } from "../_contexts/unified-progress-context";

// Inner component that uses progress context
function CourseContentPageInner() {
  const { courseId, activeFile, courseContent, activeFileIndex, setActiveFile, setActiveFileIndex } = useCourseContentState();
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  const { setCurrentLesson, courseProgress, refreshCourseProgress } = useUnifiedProgress();
  const params = useParams();
  const urlCourseId = params.courseId as string;
  const [contentData, setContentData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isQuizTaking, setIsQuizTaking] = useState(false);
  const [resumePoint, setResumePoint] = useState<ResumePoint | null>(null);
  const [showResumeNotification, setShowResumeNotification] = useState(false);
  const router = useRouter();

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

  // Determine navigation state with lesson locking
  const canGoNext = (() => {
    if (activeFileIndex >= allContentItems.length - 1) return false;
    
    const nextItem = allContentItems[activeFileIndex + 1];
    if (!nextItem || !nextItem.lesson) return true;
    
    // Check if next lesson is locked
    const currentLessonSlug = activeFile?.lesson?.slug;
    const nextLessonSlug = nextItem.lesson.slug;
    
    // If moving to a different lesson, check if it's locked
    if (currentLessonSlug !== nextLessonSlug) {
      // Find the module containing the next lesson
      const nextModule = courseContent?.modules?.find((module: any) =>
        module.lessons.some((lesson: any) => lesson.slug === nextLessonSlug)
      );
      
      if (nextModule) {
        const nextModuleIndex = courseContent?.modules?.findIndex((module: any) => module.slug === nextModule.slug);
        
        // First check if the next module is locked
        if (nextModuleIndex > 0) {
          const previousModule = courseContent.modules[nextModuleIndex - 1];
          let previousModuleCompleted = false;
          
          if (courseProgress?.lessonProgress && previousModule.lessons.length > 0) {
            const previousModuleCompletedLessons = previousModule.lessons.filter((lesson: any) => {
              const lessonProgress = courseProgress.lessonProgress[lesson.slug];
              return lessonProgress && lessonProgress.completionStatus === 'completed';
            });
            previousModuleCompleted = previousModuleCompletedLessons.length === previousModule.lessons.length;
          } else {
            // TEMPORARY: Mock previous module completion for testing
            previousModuleCompleted = nextModuleIndex === 1 ? false : true; // First module not completed
          }
          
          const isNextModuleLocked = !previousModuleCompleted;
          console.log('Navigation - Next module locking check:', {
            nextModuleSlug: nextModule.slug,
            nextModuleIndex,
            previousModuleSlug: previousModule.slug,
            previousModuleCompleted,
            isNextModuleLocked
          });
          
          if (isNextModuleLocked) {
            return false; // Cannot navigate to locked module
          }
        }
        
        // Then check if the specific lesson within the module is locked
        const nextLessonIndex = nextModule.lessons.findIndex((lesson: any) => lesson.slug === nextLessonSlug);
        
        // Check if previous lesson is completed
        if (nextLessonIndex > 0) {
          const previousLesson = nextModule.lessons[nextLessonIndex - 1];
          let previousLessonCompleted = false;
          
          if (courseProgress?.lessonProgress && previousLesson.slug) {
            const previousLessonProgress = courseProgress.lessonProgress[previousLesson.slug];
            if (previousLessonProgress) {
              previousLessonCompleted = previousLessonProgress.completionStatus === 'completed';
            }
          } else {
            // TEMPORARY: Mock previous lesson completion for testing
            previousLessonCompleted = nextLessonIndex === 1 ? false : true; // First lesson not completed
          }
          
          const isNextLessonLocked = !previousLessonCompleted;
          console.log('Navigation - Next lesson locking check:', {
            nextLessonSlug,
            nextLessonIndex,
            previousLessonSlug: previousLesson.slug,
            previousLessonCompleted,
            isNextLessonLocked
          });
          
          return !isNextLessonLocked;
        }
      }
    }
    
    return true;
  })();
  
  const canGoPrevious = activeFileIndex > 0;

  // Fetch content when activeFile changes
  useEffect(() => {
    const fetchContent = async () => {
      if (!activeFile || !urlCourseId) {
        console.log('Missing activeFile or urlCourseId:', { activeFile, urlCourseId });
        return;
      }

      console.log('Fetching content for:', activeFile);
      console.log('ActiveFile details:', {
        id: activeFile.id,
        title: activeFile.title,
        type: activeFile.type,
        hasFile: !!activeFile.file,
        fileType: activeFile.file?.type,
        filePath: activeFile.file?.path,
        hasLesson: !!activeFile.lesson,
        lessonTitle: activeFile.lesson?.title
      });
      console.log('Course ID from state:', courseId);
      console.log('Course ID from URL params:', urlCourseId);
      console.log('File path for API call:', activeFile.file?.path);
      console.log('Full API URL would be:', `/api/learner/courses/${urlCourseId}/files/${activeFile.file?.path}`);
      setLoading(true);
      try {
        // Check if activeFile has a specific file reference
        if (activeFile.file && activeFile.file.path) {
          console.log('Using specific file reference:', activeFile.file);
          console.log('File path validation:', {
            path: activeFile.file.path,
            pathType: typeof activeFile.file.path,
            pathLength: activeFile.file.path.length,
            isEmpty: activeFile.file.path.trim() === ''
          });
          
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
          console.log('Setting lesson content:', content);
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
      if (courseProgress) {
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
        }
      } else {
        // If no course progress yet, wait for it to load
        console.log('Course progress not loaded yet, waiting...');
      }
    }
  }, [activeFile, allContentItems, courseProgress, setActiveFile, setActiveFileIndex]);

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

  const handleNext = () => {
    if (canGoNext && allContentItems[activeFileIndex + 1]) {
      const nextItem = allContentItems[activeFileIndex + 1];
      
      // Check if the next item has a valid file path
      if (!nextItem.file || !nextItem.file.path || nextItem.file.path.trim() === '') {
        console.warn('Next item has no valid file path, skipping to next available item:', nextItem);
        // Try to find the next item with a valid file path
        let nextValidIndex = activeFileIndex + 1;
        while (nextValidIndex < allContentItems.length) {
          const item = allContentItems[nextValidIndex];
          if (item.file && item.file.path && item.file.path.trim() !== '') {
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
            return;
          }
          nextValidIndex++;
        }
        // If no valid item found, go to courses page
        console.log('No valid items found, redirecting to courses');
        router.push(`/courses/`);
        return;
      }
      
      setActiveFile({
        id: nextItem.id,
        title: nextItem.title,
        type: nextItem.type as "reading" | "video" | "assignment" | "exam",
        duration: nextItem.duration,
        completed: false,
        locked: false,
        active: true,
        file: nextItem.file, // Pass the file reference
        lesson: nextItem.lesson, // Pass the lesson reference
      });
      setActiveFileIndex(activeFileIndex + 1);
      console.log('Navigating to next item:', nextItem.title, 'with file:', nextItem.file);
    } else {
      router.push(`/courses/`);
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
  const params = useParams();
  const urlCourseId = params.courseId as string;

  return (
    <UnifiedProgressProvider courseId={urlCourseId}>
      <CourseContentPageInner />
    </UnifiedProgressProvider>
  );
}
