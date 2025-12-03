"use client";

import { useCourseContentState } from "@/hooks/use-course-content-state";
import { usePostAssessmentStatus } from "@/hooks/use-post-assessment-status";
import { usePreAssessmentStatus } from "@/hooks/use-pre-assessment-status";
import {
    getAllContentItems,
    getNextContentItem,
    loadLessonContent,
} from "@/lib/course-content-utils";
import { findNextLessonToComplete } from "@/lib/course-resume-utils";
import { getFile } from "@/services/digital-ocean-api";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { CourseContentMain } from "../_components/course-content-main";
import { CourseInfoSidebar } from "../_components/course-info-sidebar";
import { useFocusMode } from "../_contexts/focus-mode-context";
import { useUnifiedProgress } from "../_contexts/unified-progress-context";

// Inner component that uses progress context
function CourseContentPageInner({
  wrapperRefreshFn,
  setWrapperRefreshFn,
}: {
  wrapperRefreshFn: (() => Promise<void>) | null;
  setWrapperRefreshFn: (fn: (() => Promise<void>) | null) => void;
}) {
  const {
    courseId,
    activeFile,
    courseContent,
    activeFileIndex,
    setActiveFile,
    setActiveFileIndex,
  } = useCourseContentState();
  
  // Removed verbose logging
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  const { setCurrentLesson, courseProgress, refreshCourseProgress } =
    useUnifiedProgress();
  const params = useParams();
  const urlCourseId = params.courseId as string;
  
  // Check pre-assessment status
  const { 
    data: preAssessmentStatus, 
    isLoading: preAssessmentLoading 
  } = usePreAssessmentStatus(urlCourseId);
  
  // Check post-assessment status
  const { data: postAssessmentStatus } = usePostAssessmentStatus(urlCourseId);
  const [contentData, setContentData] = useState<any>(null);
  const [loading, setLoading] = useState(true); // Start with loading true
  const [isInitialized, setIsInitialized] = useState(false);
  const [isQuizTaking, setIsQuizTaking] = useState(false);
  const [retryTrigger, setRetryTrigger] = useState(0); // Trigger to force re-fetch
  const router = useRouter();
  
  // Track if we just completed a file and navigated (to skip lock check in fetchContent)
  const justCompletedFileAndNavigatedRef = useRef(false);
  
  // Track the last file we evaluated locks for to prevent infinite loops
  const lastEvaluatedFileRef = useRef<string | null>(null);
  
  // Retry mechanism for locked content - periodically re-check if content is now unlocked
  const lockRetryIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Use unified progress context instead of separate progress manager
  const unifiedProgress = useUnifiedProgress();
  const {
    courseProgress: summary,
    detailedProgress: progress,
    hierarchicalProgress,
    isLoading: progressLoading,
    getLastAccessedLesson,
    handleNextLesson,
    isLessonUnlocked,
    refreshAllProgress,
    refreshHierarchicalProgress,
    trackFileCompletion,
  } = unifiedProgress;

  // Create getInitialLesson function based on unified progress
  const getInitialLesson = useCallback(() => {
    const lastLesson = getLastAccessedLesson();
    if (lastLesson) {
      console.log("Navigating to last accessed lesson:", lastLesson);
      return lastLesson;
    }

    // If no last accessed lesson, start with first lesson
    if (
      progress &&
      progress.unifiedLessons &&
      progress.unifiedLessons.length > 0
    ) {
      const firstLesson = progress.unifiedLessons[0].lessonSlug;
      console.log(
        "No last accessed lesson, starting with first lesson:",
        firstLesson
      );
      return firstLesson;
    }

    return null;
  }, [getLastAccessedLesson, progress]);

  // Create a flat list of all content items for navigation using utility function
  const allContentItems = useMemo(() => {
    // Removed verbose logging
    const items = getAllContentItems(courseContent);
    
    // 🔒 ENHANCED: Also check progress-based locking if manifest doesn't have isLocked
    // This ensures locks work even if backend doesn't send isLocked in manifest yet
    const itemsWithProgressLocks = items.map((item) => {
      // If item is already locked from manifest, keep it locked
      if (item.locked || item.file?.isLocked) {
        return item;
      }
      
      // Otherwise, check if lesson is unlocked using progress data
      // This matches the sidebar's lock logic
      if (!item.lesson?.slug || !hierarchicalProgress) {
        return item;
      }
      
      if (item.lesson?.slug && hierarchicalProgress) {
        const moduleProgress = hierarchicalProgress.modules?.find(
          (m: any) => m.moduleSlug === item.lesson?.moduleSlug
        );
        
        if (moduleProgress) {
          const lessonProgress = moduleProgress.lessons?.find(
            (l: any) => l.lessonSlug === item.lesson?.slug
          );
          
          // Check if previous lesson is completed
          const lessonIndex = moduleProgress.lessons?.findIndex(
            (l: any) => l.lessonSlug === item.lesson?.slug
          );
          
          console.log(`🔒 Lesson index check for "${item.title}":`, {
            lessonIndex,
            totalLessons: moduleProgress.lessons?.length,
            isFirstLesson: lessonIndex === 0,
            isFirstModule: moduleProgress === hierarchicalProgress.modules?.[0],
          });
          
          if (lessonIndex !== undefined && lessonIndex > 0) {
            const previousLesson = moduleProgress.lessons[lessonIndex - 1];
            const isPreviousCompleted = previousLesson?.completionStatus === 'completed';
            
            console.log(`🔒 Previous lesson check for "${item.title}":`, {
              previousLessonSlug: previousLesson?.lessonSlug,
              previousLessonStatus: previousLesson?.completionStatus,
              isPreviousCompleted,
            });
            
            if (!isPreviousCompleted) {
              console.log(`🔒 LOCKING "${item.title}" - Previous lesson not completed`);
              // Lock this item because previous lesson is not completed
              return {
                ...item,
                locked: true,
                file: {
                  ...item.file,
                  isLocked: true,
                },
              };
            }
          }
          
          // Check if previous module is completed (for first lesson of a module)
          if (lessonIndex === 0 && moduleProgress !== hierarchicalProgress.modules?.[0]) {
            const moduleIndex = hierarchicalProgress.modules?.findIndex(
              (m: any) => m.moduleSlug === item.lesson?.moduleSlug
            );
            
            if (moduleIndex !== undefined && moduleIndex > 0) {
              const previousModule = hierarchicalProgress.modules[moduleIndex - 1];
              const isPreviousModuleCompleted = 
                previousModule.completedLessons === previousModule.totalLessons;
              
              if (!isPreviousModuleCompleted) {
                console.log(`🔒 LOCKING "${item.title}" - Previous module not completed`);
                // Lock this item because previous module is not completed
                return {
                  ...item,
                  locked: true,
                  file: {
                    ...item.file,
                    isLocked: true,
                  },
                };
              }
            }
          }
        } else {
          // FALLBACK: Use manifest-based locking when hierarchicalProgress.modules is empty
          // This matches the sidebar's logic
          if (courseContent?.modules) {
            const moduleIndex = courseContent.modules.findIndex(
              (m: any) => m.slug === item.lesson?.moduleSlug
            );
            
            // If not the first module, check if previous module is completed
            if (moduleIndex > 0) {
              const previousModule = courseContent.modules[moduleIndex - 1];
              
              // Check if previous module's lessons are completed using hierarchicalProgress
              // We need to check if all lessons in previous module are completed
              let previousModuleAllLessonsCompleted = false;
              
              if (hierarchicalProgress?.modules && hierarchicalProgress.modules.length > 0) {
                const previousModuleProgress = hierarchicalProgress.modules.find(
                  (m: any) => m.moduleSlug === previousModule.slug
                );
                if (previousModuleProgress) {
                  previousModuleAllLessonsCompleted =
                    previousModuleProgress.completedLessons === previousModuleProgress.totalLessons;
                }
              } else {
                // No hierarchical progress modules - use unified progress as fallback
                // Check if all lessons in previous module are completed
                const previousModuleLessons = previousModule.lessons || [];
                console.log(`🔍 Fallback lock check for "${item.title}":`, {
                  previousModuleSlug: previousModule.slug,
                  previousModuleLessonsCount: previousModuleLessons.length,
                  previousModuleLessons: previousModuleLessons.map((l: any) => l.slug),
                  unifiedLessonsCount: progress?.unifiedLessons?.length || 0,
                  unifiedLessonSlugs: progress?.unifiedLessons?.map((l: any) => l.lessonSlug) || [],
                });
                
                const allPreviousLessonsCompleted = previousModuleLessons.every((lesson: any) => {
                  // Check unified progress for lesson completion
                  // Use case-insensitive matching and handle different slug formats
                  const lessonProgress = progress?.unifiedLessons?.find(
                    (l: any) => {
                      const manifestSlug = lesson.slug?.toLowerCase();
                      const progressSlug = l.lessonSlug?.toLowerCase();
                      // Exact match
                      if (manifestSlug === progressSlug) return true;
                      // Check if progress slug contains manifest slug or vice versa
                      if (manifestSlug && progressSlug) {
                        return progressSlug.includes(manifestSlug) || manifestSlug.includes(progressSlug);
                      }
                      return false;
                    }
                  );
                  const isCompleted = lessonProgress?.completionStatus === 'completed';
                  console.log(`  - Lesson "${lesson.slug}":`, {
                    foundInProgress: !!lessonProgress,
                    progressSlug: lessonProgress?.lessonSlug,
                    completionStatus: lessonProgress?.completionStatus,
                    isCompleted,
                  });
                  return isCompleted;
                });
                previousModuleAllLessonsCompleted = allPreviousLessonsCompleted && previousModuleLessons.length > 0;
                console.log(`🔍 Fallback lock result:`, {
                  allPreviousLessonsCompleted,
                  previousModuleAllLessonsCompleted,
                  willLock: !previousModuleAllLessonsCompleted,
                });
              }
              
              if (!previousModuleAllLessonsCompleted) {
                console.log(`🔒 LOCKING "${item.title}" - Previous module not completed (fallback)`);
                return {
                  ...item,
                  locked: true,
                  file: {
                    ...item.file,
                    isLocked: true,
                  },
                };
              }
            }
          }
        }
      }
      
      return item;
    });
    
    // Only log lock status summary if there are locked items
    const lockedItems = itemsWithProgressLocks.filter(item => item.locked || item.file?.isLocked);
    if (lockedItems.length > 0) {
      console.log("🔒 Locked items:", lockedItems.map(item => ({
        title: item.title,
        moduleSlug: item.lesson?.moduleSlug,
        lessonSlug: item.lesson?.slug,
      })));
    }
    return itemsWithProgressLocks;
  }, [courseContent, hierarchicalProgress, progress]);

  // Force refresh course progress when page loads
  useEffect(() => {
    if (urlCourseId) {
      console.log("Page loaded, refreshing course progress for:", urlCourseId);
      refreshCourseProgress();
    }
  }, [urlCourseId, refreshCourseProgress]);

  // Manage initial loading state - only show loading if we don't have basic data
  // Once we have content items and an active file, let content fetching manage its own loading
  useEffect(() => {
    // Only require basic data to be ready, not full initialization
    const isBasicDataReady =
      allContentItems.length > 0 && // Content items are available
      activeFile; // Active file is set

    // Only set loading to true initially if we don't have basic data
    // Once we have basic data, content fetching will manage loading state
    // Don't override loading if content has already been loaded (contentData exists)
    if (!isBasicDataReady && !contentData) {
      setLoading(true);
    } else if (isBasicDataReady && loading && !contentData) {
      // If we have basic data but no content yet, keep loading true
      // Content fetching will set it to false when done
      // Don't set it to false here to avoid flickering
    }
  }, [
    allContentItems.length,
    activeFile,
    contentData,
  ]);

  // Note: Initial lesson navigation is now handled by the CourseContentPageWrapper component

  // Determine navigation state using progress API
  const canGoNext = useMemo(() => {
    // Removed verbose logging

    if (activeFileIndex >= allContentItems.length - 1) {
      // Only enable Finish button if we're on the last item of the entire course
      // AND the current lesson is the last lesson of the last module
      const currentLesson = activeFile?.lesson;
      if (currentLesson && courseContent?.modules) {
        const lastModule =
          courseContent.modules[courseContent.modules.length - 1];
        const lastLesson = lastModule?.lessons?.[lastModule.lessons.length - 1];

        const isLastLessonOfLastModule =
          currentLesson.slug === lastLesson?.slug &&
          currentLesson.moduleSlug === lastModule?.slug;

        console.log(
          "🔍 Last item reached, checking if it's the last lesson of last module:",
          {
            currentLessonSlug: currentLesson.slug,
            currentModuleSlug: currentLesson.moduleSlug,
            lastModuleSlug: lastModule?.slug,
            lastLessonSlug: lastLesson?.slug,
            isLastLessonOfLastModule,
            shouldEnableFinish: isLastLessonOfLastModule,
          }
        );

        return isLastLessonOfLastModule;
      }

      console.log(
        "🔍 Last item reached but not last lesson of last module, disabling Finish button"
      );
      return false;
    }

    const nextItem = allContentItems[activeFileIndex + 1];
    if (!nextItem || !nextItem.lesson) {
      console.log("🔍 No next item or lesson, canGoNext = true");
      return true;
    }

    // Use the progress API to check if the next lesson is unlocked
    const nextLessonSlug = nextItem.lesson.slug;
    const currentLessonSlug = activeFile?.lesson?.slug;

    // Removed verbose logging

    // If moving to a different lesson, check if next lesson should be accessible
    if (currentLessonSlug !== nextLessonSlug) {
      // Removed verbose logging

      // Get all lesson slugs in order from the manifest
      const allLessonSlugs: string[] = [];
      if (courseContent && courseContent.modules) {
        courseContent.modules.forEach((module: any) => {
          if (module.lessons) {
            module.lessons.forEach((lesson: any) => {
              allLessonSlugs.push(lesson.slug);
            });
          }
        });
      }

      // Removed verbose logging

      if (allLessonSlugs.length === 0) {
        console.warn(
          "⚠️ No lessons found in manifest, defaulting canGoNext = true"
        );
        return true; // If no manifest data, allow navigation
      }

      const currentLessonIndex = allLessonSlugs.indexOf(currentLessonSlug);
      const nextLessonIndex = allLessonSlugs.indexOf(nextLessonSlug);

      // If the next lesson is the immediate sequential next lesson, allow navigation
      // This is because the content component will mark the current lesson as completed when "Next" is clicked
      const isSequentialNextLesson = nextLessonIndex === currentLessonIndex + 1;

      // Also check if the next lesson is already unlocked (for cases where lessons have been completed before)
      const isNextLessonUnlocked = isLessonUnlocked(
        nextLessonSlug,
        courseContent
      );

      const finalDecision = isSequentialNextLesson || isNextLessonUnlocked;

      // Removed verbose logging

      // Allow navigation if:
      // 1. Next lesson is the immediate sequential next lesson (will be unlocked when current is completed)
      // 2. OR next lesson is already unlocked (lesson has been accessed before)
      return finalDecision;
    }

    // If staying in the same lesson, allow navigation to next content within that lesson
    // The lesson will be marked as completed when the user clicks "Next", not before
    // Removed verbose logging
    return true;
  }, [
    activeFileIndex,
    allContentItems,
    activeFile?.lesson?.slug,
    summary,
    progress,
    unifiedProgress?.hierarchicalProgress,
    isLessonUnlocked,
  ]);

  const canGoPrevious = activeFileIndex > 0;

  // Retry mechanism: periodically re-check if locked content is now unlocked
  const startLockRetry = useCallback(() => {
    // Clear any existing retry interval
    if (lockRetryIntervalRef.current) {
      clearInterval(lockRetryIntervalRef.current);
      lockRetryIntervalRef.current = null;
    }

    let retryCount = 0;
    const maxRetries = 5; // Retry for ~15 seconds (5 retries × 3 seconds)
    const retryDelay = 3000; // 3 seconds

    console.log("🔄 Starting lock retry mechanism...");

    lockRetryIntervalRef.current = setInterval(() => {
      retryCount++;
      
      // Stop retrying after max attempts
      if (retryCount > maxRetries) {
        console.log("⏹️ Lock retry stopped - max attempts reached");
        if (lockRetryIntervalRef.current) {
          clearInterval(lockRetryIntervalRef.current);
          lockRetryIntervalRef.current = null;
        }
        return;
      }

      // Only retry if content is still loading (not yet loaded successfully)
      // Since we're not setting error messages anymore, check if content has loaded
      if (contentData && !contentData.error) {
        console.log("✅ Lock retry stopped - content has loaded successfully");
        if (lockRetryIntervalRef.current) {
          clearInterval(lockRetryIntervalRef.current);
          lockRetryIntervalRef.current = null;
        }
        return;
      }
      
      // Also stop if we're not in a loading state (something else happened)
      if (!loading) {
        console.log("⏹️ Lock retry stopped - not in loading state");
        if (lockRetryIntervalRef.current) {
          clearInterval(lockRetryIntervalRef.current);
          lockRetryIntervalRef.current = null;
        }
        return;
      }

      if (!activeFile) {
        console.log("⏹️ Lock retry stopped - no active file");
        if (lockRetryIntervalRef.current) {
          clearInterval(lockRetryIntervalRef.current);
          lockRetryIntervalRef.current = null;
        }
        return;
      }

      // Check if pre-assessment/progress has finished loading
      const shouldIgnoreAllLocksNow = preAssessmentLoading && !justCompletedFileAndNavigatedRef.current;
      const shouldIgnoreManifestLockNow = 
        preAssessmentLoading ||
        !preAssessmentStatus?.hasPreAssessment || // No pre-assessment exists, ignore manifest locks
        (preAssessmentStatus?.hasPreAssessment && preAssessmentStatus.isCompleted);
      
      const isManifestLockedNow = 
        shouldIgnoreManifestLockNow 
          ? false
          : (activeFile?.file?.isLocked || false);
      
      const isSequentiallyLockedNow = shouldIgnoreAllLocksNow 
        ? false
        : (activeFile?.locked || false);
      
      const isFirstLessonNow = courseContent?.modules?.[0]?.lessons?.[0]?.slug === activeFile?.lesson?.slug;
      
      console.log(`🔄 Lock retry attempt ${retryCount}/${maxRetries}:`, {
        preAssessmentLoading,
        preAssessmentCompleted: preAssessmentStatus?.isCompleted,
        progressLoading,
        isManifestLockedNow,
        isSequentiallyLockedNow,
        shouldIgnoreAllLocksNow,
        isFirstLessonNow,
        stillLocked: !shouldIgnoreAllLocksNow && !isFirstLessonNow && (isManifestLockedNow || isSequentiallyLockedNow),
      });

      // If locks are now cleared (progress/pre-assessment finished loading), retry loading content
      if (shouldIgnoreAllLocksNow || (!isManifestLockedNow && !isSequentiallyLockedNow)) {
        console.log("✅ Lock cleared! Retrying content load...");
        if (lockRetryIntervalRef.current) {
          clearInterval(lockRetryIntervalRef.current);
          lockRetryIntervalRef.current = null;
        }
        // Clear error and set a flag to skip lock checks on retry
        justCompletedFileAndNavigatedRef.current = true; // Skip lock checks
        setContentData(null);
        setLoading(true);
        // Increment retryTrigger to force useEffect to re-run and call fetchContent
        setRetryTrigger((prev) => prev + 1);
        // Clear the skip flag after a delay to allow content to load
        setTimeout(() => {
          justCompletedFileAndNavigatedRef.current = false;
        }, 2000);
      }
    }, retryDelay);
  }, [activeFile, preAssessmentLoading, preAssessmentStatus, progressLoading, courseContent, loading, contentData]);

  // Cleanup retry interval on unmount or when activeFile changes
  useEffect(() => {
    return () => {
      if (lockRetryIntervalRef.current) {
        clearInterval(lockRetryIntervalRef.current);
        lockRetryIntervalRef.current = null;
      }
    };
  }, [activeFile?.id]);

  // Fetch content when activeFile changes
  useEffect(() => {
    // Removed verbose logging

    const fetchContent = async () => {
      if (!activeFile || !urlCourseId) {
        console.log("⏭️ fetchContent: Skipping - no activeFile or urlCourseId");
        return;
      }

      // 🔒 SECURITY CHECK: Verify content is unlocked before loading
      // BUT: Skip lock check for first lesson of first module (always unlocked)
      // AND: Skip lock check if we just completed a file and navigated (user is actively progressing)
      const isFirstLesson = courseContent?.modules?.[0]?.lessons?.[0]?.slug === activeFile.lesson?.slug;
      const shouldSkipLockCheck = justCompletedFileAndNavigatedRef.current;
      
      if (shouldSkipLockCheck) {
        console.log("🚀 SKIPPING lock check - user just completed file and navigated");
        // Clear the flag after a short delay to allow content to load
        setTimeout(() => {
          justCompletedFileAndNavigatedRef.current = false;
        }, 1000);
      }
      
      // Only honor pre-assessment-based locking from the manifest when pre-assessment exists AND is not completed.
      // Once pre-assessment is completed, ignore manifest isLocked flags but still respect sequential learning locks.
      // IMPORTANT: If pre-assessment is still loading, proceed optimistically (don't block) - we'll re-check if needed
      
      // If pre-assessment is still loading, skip ALL lock checks optimistically
      // This prevents false positives where locks block content before we know pre-assessment status
      // The sequential lock check might be incorrectly blocking content due to stale progress data
      const shouldIgnoreAllLocksWhileLoading = preAssessmentLoading && !shouldSkipLockCheck;
      
      const shouldIgnoreManifestLock = 
        preAssessmentLoading || // If loading, ignore manifest locks optimistically
        !preAssessmentStatus?.hasPreAssessment || // No pre-assessment exists, ignore manifest locks
        (preAssessmentStatus?.hasPreAssessment && preAssessmentStatus.isCompleted);
      
      // Check locks: ignore manifest isLocked if pre-assessment is done or loading
      const isManifestLocked = 
        shouldIgnoreManifestLock 
          ? false // Pre-assessment completed or loading, ignore manifest locks
          : (activeFile.file?.isLocked || false); // Pre-assessment not completed, check manifest locks
      
      // For sequential locks: if pre-assessment is loading, ignore them optimistically
      // This is because sequential lock calculations might be based on stale progress data
      const isSequentiallyLocked = shouldIgnoreAllLocksWhileLoading 
        ? false // Pre-assessment loading, ignore sequential locks optimistically
        : (activeFile.locked || false);
      
      // Only check locks if we're not skipping and not first lesson
      console.log("🔍 Lock evaluation summary:", {
        title: activeFile.title,
        shouldIgnoreAllLocksWhileLoading,
        shouldSkipLockCheck,
        isFirstLesson,
        isManifestLocked,
        isSequentiallyLocked,
        preAssessmentLoading,
        preAssessmentCompleted: preAssessmentStatus?.isCompleted,
        willBlock: !shouldIgnoreAllLocksWhileLoading && !shouldSkipLockCheck && !isFirstLesson && (isManifestLocked || isSequentiallyLocked),
      });

      if (!shouldIgnoreAllLocksWhileLoading && !shouldSkipLockCheck && !isFirstLesson && (isManifestLocked || isSequentiallyLocked)) {
        console.log("🔒 Content appears locked, waiting for progress data to load...", {
          title: activeFile.title,
          manifestIsLocked: activeFile.file?.isLocked,
          sequentiallyLocked: activeFile.locked,
          preAssessmentLoading,
          preAssessmentCompleted: preAssessmentStatus?.isCompleted,
        });
        // Don't show error - just keep loading state and let retry mechanism handle it
        // This provides a smoother UX without jarring error messages
        setLoading(true);
        
        // Start retry mechanism - re-check lock status periodically
        startLockRetry();
        return;
      }

      // Check if lesson is unlocked (skip for first lesson, if we just completed a file, or if pre-assessment is loading)
      if (!shouldIgnoreAllLocksWhileLoading && !shouldSkipLockCheck && !isFirstLesson && activeFile.lesson?.slug) {
        const isUnlocked = isLessonUnlocked(
          activeFile.lesson.slug,
          courseContent
        );

        console.log("🔍 Lesson unlock check:", {
          lessonSlug: activeFile.lesson.slug,
          isUnlocked,
          preAssessmentLoading,
          preAssessmentCompleted: preAssessmentStatus?.isCompleted,
          shouldIgnoreAllLocksWhileLoading,
          willCheck: !shouldIgnoreAllLocksWhileLoading && !shouldSkipLockCheck && !isFirstLesson,
        });

        if (!isUnlocked) {
          console.log("🔒 Lesson appears locked, waiting for progress data to load...", {
            lessonSlug: activeFile.lesson.slug,
            preAssessmentLoading,
            preAssessmentCompleted: preAssessmentStatus?.isCompleted,
            activeFileLocked: activeFile.locked,
            activeFileCompleted: activeFile.completed,
          });
          // Don't show error - just keep loading state and let retry mechanism handle it
          // This provides a smoother UX without jarring error messages
          setLoading(true);
          
          // Start retry mechanism - re-check lock status periodically
          startLockRetry();
          return;
        }
      } else {
        console.log("⏭️ Skipping lesson unlock check:", {
          shouldIgnoreAllLocksWhileLoading,
          shouldSkipLockCheck,
          isFirstLesson,
          hasLessonSlug: !!activeFile.lesson?.slug,
        });
      }

      setLoading(true);
      try {
        // Check if activeFile has a specific file reference
        if (activeFile.file && activeFile.file.path) {
          // Validate file path before making API call
          if (activeFile.file.path.trim() === "") {
            throw new Error("File path is empty");
          }

          // Use the specific file reference
          const file = activeFile.file;

          // ⚠️ CRITICAL: Check for SCORM content FIRST before any other processing
          if (file.type === "scorm" || file.scorm?.sco_id) {
            // For SCORM content, don't fetch the HTML file
            // The ScormPlayer component will handle the launch via SCORM API
            console.log(
              "✅ SCORM content detected EARLY - skipping file fetch, will use ScormPlayer"
            );
            console.log("SCORM details:", {
              type: file.type,
              scoId: file.scorm?.sco_id,
              path: file.path,
              hasScormInPath: file.path?.includes("scorm"),
            });
            // Set null content data - ScormPlayer will handle everything
            setContentData(null);
            setLoading(false);
            return; // EXIT EARLY - don't process any further
          }

          if (file.type === "video") {
            // Handle video content
            try {
              const response = await getFile(urlCourseId, file.path);
              if (response.code === 200 && response.data) {
                let videoData: any = response.data.content;
                if (typeof videoData === "string") {
                  try {
                    videoData = JSON.parse(videoData);
                  } catch (e) {
                    console.error("Failed to parse video data:", e);
                    // If parsing fails, treat as direct video URL
                    videoData = { url: response.data.content };
                  }
                }
                console.log("Setting video content:", videoData);
                setContentData(videoData);
              } else {
                throw new Error("Failed to load video content from API");
              }
            } catch (apiError) {
              console.error("API error for video content:", apiError);
              // Fallback to default content or show error
              if (file.defaultContent) {
                setContentData({ url: file.defaultContent });
              } else {
                throw new Error(`Video file not found: ${file.path}`);
              }
            }
          } else if (file.type === "reading") {
            // For reading files, try to fetch from API first, then fall back to default content
            if (!file.path) {
              console.error("No file path available for reading content");
              if (file.defaultContent) {
                setContentData(file.defaultContent);
              } else {
                throw new Error("No content available");
              }
            } else {
              try {
                console.log(
                  "Making API call to fetch reading content for path:",
                  file.path
                );
                const response = await getFile(urlCourseId, file.path);
                console.log("API response for reading content:", response);

                if (
                  response.code === 200 &&
                  response.data &&
                  response.data.content
                ) {
                  console.log(
                    "Setting reading content from API:",
                    response.data.content
                  );
                  setContentData(response.data.content);
                } else if (file.defaultContent) {
                  console.log(
                    "API response empty, using default content:",
                    file.defaultContent
                  );
                  setContentData(file.defaultContent);
                } else {
                  console.error("No content available from API or default");
                  throw new Error("No content available");
                }
              } catch (apiError) {
                console.error("API error for reading content:", apiError);
                // Fallback to default content
                if (file.defaultContent) {
                  console.log(
                    "Using default content due to API error:",
                    file.defaultContent
                  );
                  setContentData(file.defaultContent);
                } else {
                  console.error("No default content available either");
                  throw new Error(`Reading file not found: ${file.path}`);
                }
              }
            }
          } else {
            // NOTE: SCORM detection has been moved to the top of this function
            // All SCORM files should be caught by the early check above

            // Load content from API for other file types
            try {
              const response = await getFile(urlCourseId, file.path);
              if (response.code === 200 && response.data) {
                let content = response.data.content;

                // Parse content based on type and file extension
                if (file.path.endsWith(".json")) {
                  try {
                    content = JSON.parse(content);
                  } catch (e) {
                    console.error("Failed to parse JSON content:", e);
                  }
                }

                // Handle HTML content that might contain JSON
                if (typeof content === "string") {
                  try {
                    // Check if HTML content contains JSON
                    if (
                      content.trim().startsWith("{") ||
                      content.trim().startsWith("[")
                    ) {
                      content = JSON.parse(content);
                    }
                  } catch (e) {
                    // If parsing fails, keep as HTML
                    console.log("Content is HTML, keeping as string");
                  }
                }

                console.log("Setting API content:", content);
                setContentData(content);
              } else {
                throw new Error("Failed to load content from API");
              }
            } catch (apiError) {
              console.error("API error for other file types:", apiError);
              // Fallback to default content if available
              if (file.defaultContent) {
                console.log(
                  "Using default content due to API error:",
                  file.defaultContent
                );
                setContentData(file.defaultContent);
              } else {
                throw new Error(`File not found: ${file.path}`);
              }
            }
          }
        } else {
          console.log(
            "No file reference or file path found, using fallback logic"
          );
          console.log(
            "ActiveFile structure:",
            JSON.stringify(activeFile, null, 2)
          );
          // Fallback to old logic for backward compatibility
          let targetLesson: any = null;

          if (courseContent && courseContent.modules) {
            for (const courseModule of courseContent.modules) {
              for (const lesson of courseModule.lessons) {
                const displayFile = lesson.files?.find(
                  (file: any) =>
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
            throw new Error("Lesson not found for this file");
          }

          // Use the utility function to load lesson content
          const content = await loadLessonContent(
            urlCourseId,
            targetLesson,
            getFile
          );
          setContentData(content);
        }
      } catch (error: any) {
        console.error("❌ Error fetching content:", {
          error,
          status: error?.response?.status,
          statusText: error?.response?.statusText,
          message: error?.message,
          data: error?.response?.data,
          filePath: activeFile.file?.path,
          lessonSlug: activeFile.lesson?.slug,
          moduleSlug: activeFile.lesson?.moduleSlug,
        });
        
        // Check if error is 403 Forbidden (locked content or pre-assessment not completed)
        if (error?.response?.status === 403 || error?.status === 403 || error?.response?.data?.statusCode === 403) {
          // Backend format: { statusCode: 403, message: "...", error: "Forbidden" }
          // Axios wraps it, so we check error.response.data.message
          const errorMessage = 
            error?.response?.data?.message || 
            error?.message || 
            "This content is locked. Complete all previous lessons to unlock it.";
          
          console.error("🔒 403 Forbidden received:", {
            errorMessage,
            statusCode: error?.response?.data?.statusCode,
            status: error?.response?.status,
            filePath: activeFile.file?.path,
            lessonSlug: activeFile.lesson?.slug,
            fullError: error?.response?.data,
          });
          
          if (errorMessage.toLowerCase().includes("pre-assessment") || 
              errorMessage.toLowerCase().includes("pre assessment") ||
              errorMessage.toLowerCase().includes("preassessment")) {
            // Show toast with link to pre-assessment
            toast.error("Pre-Assessment Required", {
              description: errorMessage || "Please complete the pre-assessment before accessing course content.",
              action: {
                label: "Take Pre-Assessment",
                onClick: () => {
                  // Navigate to pre-assessment if examId is available
                  // This will be handled by the lock screen/modal
                  window.location.reload(); // Reload to show lock screen
                },
              },
            });
            setContentData({ 
              error: "Pre-assessment required",
              requiresPreAssessment: true 
            });
            return;
          } else {
            // Generic 403 - locked content
            // Use backend message if available, otherwise use default
            toast.error("Content is locked", {
              description: errorMessage,
            });
            setContentData({ 
              error: "Content is locked",
              isLocked: true 
            });
            return;
          }
        }
        
        setContentData({ error: "Failed to load content" });
      } finally {
        setLoading(false);
      }
    };

    // Fetch content when we have an active file
    // The lock checks inside fetchContent will prevent loading locked content
    if (activeFile && urlCourseId) {
      // Don't wait for initialization - fetch immediately
      // The lock checks will prevent loading locked content
      fetchContent();
    }
    // Only depend on stable values to avoid infinite loops
    // Don't include preAssessmentStatus in dependencies - use refs or access directly in fetchContent
    // The function will have access to latest values via closure
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeFile?.id, // Use specific properties instead of whole object
    activeFile?.file?.path,
    urlCourseId, 
    courseContent,
    retryTrigger, // Include retryTrigger to force re-fetch when retry mechanism triggers
    // Note: preAssessmentStatus is accessed via closure, not dependency, to prevent infinite loops
  ]);

  // Re-evaluate locks when pre-assessment status finishes loading
  // This ensures we re-check locks after initial load when pre-assessment status becomes available
  useEffect(() => {
    // Only re-run if:
    // 1. Pre-assessment finished loading (was loading, now not loading)
    // 2. We have an active file
    // 3. Content has a lock error that might be resolved now
    if (
      !preAssessmentLoading && 
      activeFile && 
      urlCourseId && 
      (contentData?.error === "Content is locked" || contentData?.error === "Lesson is locked")
    ) {
      // Clear the error and let the main useEffect handle re-fetching
      // This will re-run fetchContent with the correct pre-assessment status
      setContentData(null);
      setLoading(true);
    }
  }, [preAssessmentLoading, activeFile?.id, urlCourseId]);

  // Find resume point and set initial content
  useEffect(() => {
    // Removed verbose logging

    // Simple logic: if no active file and we have data, select the resume point
    // BUT: Don't reset if we're already initialized (prevents quiz state reset)
    // Allow content to load even if progress isn't ready (prevents flickering)
    // If progress isn't ready, we'll use first item and update when progress arrives
    if (
      !activeFile &&
      allContentItems.length > 0 &&
      !isInitialized
    ) {
      // Removed verbose logging

      // Check if there's any progress at all (safely check courseProgress)
      const hasAnyProgress =
        courseProgress?.lessonProgress &&
        Object.keys(courseProgress.lessonProgress).length > 0;
      // Removed verbose logging

      // Removed verbose logging

      // Use the new smart resume function that finds the next lesson to complete
      // Only use resume if we have progress data, otherwise use first item
      let resume = null;
      const hasProgressData = hierarchicalProgress || progress || courseProgress;
      
      // Don't trust lock status if pre-assessment or progress is still loading
      // Lock calculations might be based on stale/incomplete data
      const shouldTrustLockStatus = !preAssessmentLoading && !progressLoading;
      
      if (hasProgressData) {
        const callId = Math.random().toString(36).substr(2, 9);
        // Removed verbose logging
        
        resume = findNextLessonToComplete(
          courseProgress,
          allContentItems,
          progress,
          callId,
          hierarchicalProgress
        );

        // Removed verbose logging
      } else {
        // Removed verbose logging
      }

      if (resume) {
        const resumeItem = allContentItems[resume.fileIndex];
        // Removed verbose logging

        // 🔒 SECURITY CHECK: Verify resume item is not locked
        // BUT: Don't trust lock status if progress/pre-assessment isn't ready
        const isResumeItemLocked = shouldTrustLockStatus && (resumeItem?.file?.isLocked || resumeItem?.locked);
        
        if (isResumeItemLocked) {
          console.error("🔒 BLOCKED: Resume target is locked, finding next unlocked item:", {
            title: resumeItem?.title,
            fileIndex: resume.fileIndex,
            isLocked: resumeItem?.file?.isLocked,
            locked: resumeItem?.locked,
          });
          
          // Find next unlocked item
          const nextUnlockedItem = allContentItems.find((item, index) => 
            index > resume.fileIndex && 
            !item.file?.isLocked && 
            !item.locked
          );
          
          if (nextUnlockedItem) {
            const nextIndex = allContentItems.indexOf(nextUnlockedItem);
            // Removed verbose logging
            // Use the next unlocked item instead
            const nextLessonWithModuleSlug = {
              ...nextUnlockedItem.lesson,
              moduleSlug: nextUnlockedItem.lesson?.moduleSlug || "default-module",
            };
            // When using next unlocked item, don't trust locked property if progress isn't ready
            const nextItemLocked = shouldTrustLockStatus ? (nextUnlockedItem.locked || false) : false;
            
            setActiveFile({
              id: nextUnlockedItem.id,
              title: nextUnlockedItem.title,
              type: nextUnlockedItem.type as "reading" | "video" | "assignment" | "exam",
              duration: nextUnlockedItem.duration,
              completed: nextUnlockedItem.completed || false,
              locked: nextItemLocked, // Only trust lock status if progress is ready
              active: true,
              file: nextUnlockedItem.file,
              lesson: nextLessonWithModuleSlug,
            });
            setActiveFileIndex(nextIndex);
            setIsInitialized(true);
            toast.info("Resumed to next available content (previous position was locked)");
            // Content will load automatically via useEffect when isInitialized becomes true
            console.log("🎯 Next unlocked item set, content should load via useEffect");
            return;
          } else {
            console.warn("⚠️ No unlocked items found after resume target, using first item");
            // Fall through to first item logic
          }
        }

        // Show resume notification for smart resume reasons
        if (resume.reason === 'next_incomplete_lesson' || resume.reason === 'current_lesson') {
          toast.success(`Resuming from: ${resumeItem?.title}`);
        }

        // Ensure resumeItem exists and has required properties
        if (!resumeItem) {
          console.error("❌ Resume item not found at index:", resume.fileIndex);
          return;
        }

        if (!resumeItem.lesson) {
          console.error("❌ Resume item missing lesson property:", resumeItem);
          return;
        }

        // Ensure moduleSlug is preserved in the lesson object
        const resumeLessonWithModuleSlug = {
          ...resumeItem.lesson,
          moduleSlug: resumeItem.lesson?.moduleSlug || "default-module",
        };

        // When resuming, don't trust the locked property if progress/pre-assessment isn't ready
        // Set locked to false optimistically - we'll check locks properly in fetchContent
        const resumeLocked = shouldTrustLockStatus ? (resumeItem.locked || false) : false;
        
        setActiveFile({
          id: resumeItem.id,
          title: resumeItem.title,
          type: resumeItem.type as "reading" | "video" | "assignment" | "exam",
          duration: resumeItem.duration,
          completed: resumeItem.completed || false,
          locked: resumeLocked, // Only trust lock status if progress is ready
          active: true,
          file: resumeItem.file,
          lesson: resumeLessonWithModuleSlug,
        });
        setActiveFileIndex(resume.fileIndex);
        setIsInitialized(true);
        
        // Content will load automatically via useEffect when isInitialized becomes true
        // Removed verbose logging
      } else {
        // Fallback to first item
        // Removed verbose logging
        const firstItem = allContentItems[0];
        // Ensure moduleSlug is preserved in the lesson object
        const firstLessonWithModuleSlug = {
          ...firstItem.lesson,
          moduleSlug: firstItem.lesson?.moduleSlug || "default-module",
        };

        // When using first item, don't trust locked property if progress/pre-assessment isn't ready
        const firstItemLocked = shouldTrustLockStatus ? (firstItem.locked || false) : false;
        
        setActiveFile({
          id: firstItem.id,
          title: firstItem.title,
          type: firstItem.type as "reading" | "video" | "assignment" | "exam",
          duration: firstItem.duration,
          completed: firstItem.completed || false,
          locked: firstItemLocked, // Only trust lock status if progress is ready
          active: true,
          file: firstItem.file,
          lesson: firstLessonWithModuleSlug,
        });
        setActiveFileIndex(0);
        setIsInitialized(true);
        
        // Content will load automatically via useEffect when isInitialized becomes true
        // Removed verbose logging
      }
    } else if (
      !activeFile &&
      allContentItems.length > 0 &&
      hasProgressData &&
      isInitialized
    ) {
      console.log(
        "⚠️ MAIN PAGE - Active file lost but already initialized, skipping reset to prevent quiz disruption"
      );
    } else {
      const hasProgressData = hierarchicalProgress || progress || courseProgress;
      // Removed verbose logging
    }
  }, [
    activeFile,
    allContentItems,
    courseProgress,
    hierarchicalProgress,
    progress,
    courseContent,
    progressLoading,
    setActiveFile,
    setActiveFileIndex,
    isInitialized,
  ]);

  // Update current lesson in progress context when active file changes
  useEffect(() => {
    if (activeFile?.lesson?.slug) {
      setCurrentLesson(activeFile.lesson.slug);

      // Update current lesson in progress system for resume functionality
      if (
        courseProgress &&
        activeFile.lesson.slug !== courseProgress.currentLessonSlug
      ) {
        console.log("Updating current lesson in progress system:", {
          from: courseProgress.currentLessonSlug,
          to: activeFile.lesson.slug,
        });

        // This will be handled by the unified progress system
        // The currentLessonSlug will be updated when progress is tracked
      }
    }
  }, [activeFile?.lesson?.slug, setCurrentLesson, courseProgress]);

  const handleNext = async () => {
    console.log("🔵 MAIN PAGE handleNext called");
    console.log("📍 Current state:", {
      activeFile: activeFile?.title,
      activeFileIndex,
      lessonSlug: activeFile?.lesson?.slug,
      moduleSlug: activeFile?.lesson?.moduleSlug,
    });

    console.log(
      "🔍 Full activeFile object:",
      JSON.stringify(activeFile, null, 2)
    );
    console.log(
      "🔍 activeFile.lesson object:",
      JSON.stringify(activeFile?.lesson, null, 2)
    );

    if (!activeFile?.lesson?.slug) {
      console.warn("No active lesson to navigate from");
      return;
    }

    // Extract moduleSlug from fileId if not available in lesson object
    let moduleSlug = activeFile?.lesson?.moduleSlug;
    if (!moduleSlug && activeFile?.id) {
      // Extract moduleSlug from fileId (file path) - same logic as trackFileCompletion
      if (activeFile.id.includes("/")) {
        const pathParts = activeFile.id.split("/");
        if (pathParts.length >= 2) {
          moduleSlug = pathParts[0]; // Extract "module-X" from the path
          console.log("🔧 Extracted moduleSlug from fileId:", moduleSlug);
        }
      }
    }

    // Fallback to courseContent lookup if still no moduleSlug
    if (!moduleSlug && courseContent?.modules && activeFile?.lesson?.slug) {
      for (const module of courseContent.modules) {
        if (
          module.lessons?.some(
            (lesson: any) => lesson.slug === activeFile.lesson?.slug
          )
        ) {
          moduleSlug = module.slug;
          console.log("🔧 Found moduleSlug from courseContent:", moduleSlug);
          break;
        }
      }
    }

    // Final fallback
    if (!moduleSlug) {
      moduleSlug = "default-module";
      console.log("🔧 Using default moduleSlug:", moduleSlug);
    }

      // Store fresh progress data for lock checking (fetched after file completion)
      let freshHierarchicalProgress: any = null;
      // Track if we just completed the last file in the current lesson
      let justCompletedLastFileInLesson = false;
      // Track if we just completed a file (used to skip lock check)
      let justCompletedAFile = false;
      
      try {
        // Track current file completion before navigating to next content
        console.log("🔄 Tracking current file completion before navigation");

        if (activeFile) {
          justCompletedAFile = true; // Mark that we're completing a file
          // Generate file ID for tracking
          const fileId =
            activeFile.id ||
            `${activeFile.type}_${activeFile.lesson?.slug}_${activeFile.title
              .replace(/\s+/g, "_")
              .toLowerCase()}`;

          // Check if this is the last file in the current lesson BEFORE tracking completion
          const currentLessonSlug = activeFile.lesson?.slug;
          if (currentLessonSlug && courseContent?.modules) {
            for (const module of courseContent.modules) {
              const lesson = module.lessons?.find((l: any) => l.slug === currentLessonSlug);
              if (lesson && lesson.files) {
                // Find the index of the current file in the lesson
                const currentFileIndex = lesson.files.findIndex(
                  (f: any) => f.path === activeFile.id || f.title === activeFile.title
                );
                // If this is the last file in the lesson, mark it
                if (currentFileIndex >= 0 && currentFileIndex === lesson.files.length - 1) {
                  justCompletedLastFileInLesson = true;
                  console.log("📌 Detected: This is the last file in the current lesson:", {
                    currentLessonSlug,
                    fileIndex: currentFileIndex,
                    totalFiles: lesson.files.length,
                    fileTitle: activeFile.title,
                  });
                }
                break;
              }
            }
          }

          try {
            // Track file completion for the current file
            await trackFileCompletion(
              fileId,
              activeFile.type as "video" | "reading" | "quiz" | "assignment",
              {
                timeSpent: 1, // Minimal time since we don't track exact time on navigation
                completedViaNavigation: true,
              }
            );
            console.log("✅ Current file completion tracked successfully");

            // CRITICAL: Give backend more time to process the file completion update
            // The backend may need to recalculate lesson completion status and update progress
            // Increased delay to ensure backend has processed the update
            await new Promise(resolve => setTimeout(resolve, 500));

          // Refresh progress data to sync frontend with backend
          console.log("🔄 Refreshing progress data after file completion");
          // CRITICAL: Get fresh progress data directly from API to check lock status
          // Don't rely on context state which may not have updated yet
          const { courseProgressAPI } = await import("@/services/course-progress-api");
          freshHierarchicalProgress = await courseProgressAPI.getHierarchicalProgress(urlCourseId);
          
          // Log detailed info about the current lesson's status after tracking
          const currentLessonSlug = activeFile?.lesson?.slug;
          if (currentLessonSlug && freshHierarchicalProgress?.modules) {
            for (const module of freshHierarchicalProgress.modules) {
              const currentLesson = module.lessons?.find(
                (l: any) => l.lessonSlug === currentLessonSlug
              );
              if (currentLesson) {
                console.log("📊 Current lesson status after file completion:", {
                  lessonSlug: currentLessonSlug,
                  completionStatus: currentLesson.completionStatus,
                  progressPercentage: currentLesson.progressPercentage,
                  filesCount: currentLesson.files?.length || 0,
                  completedFilesCount: currentLesson.files?.filter((f: any) => f.completed).length || 0,
                  allFilesCompleted: currentLesson.files?.every((f: any) => f.completed) || false,
                  files: currentLesson.files?.map((f: any) => ({
                    filePath: f.filePath,
                    completed: f.completed,
                  })),
                });
                break;
              }
            }
          }
          
          console.log("✅ Fresh hierarchical progress fetched directly:", {
            modulesCount: freshHierarchicalProgress?.modules?.length,
            courseId: freshHierarchicalProgress?.courseId,
          });
          
          // Also refresh context state for sidebar updates
          await refreshHierarchicalProgress();
          await refreshAllProgress();
          console.log("✅ Progress data refreshed in context");
        } catch (error) {
          console.error("❌ Failed to track current file completion:", error);
          // Continue with navigation even if tracking fails
        }
      }

      // Get the next content item (could be next file in same lesson or first file of next lesson)
      // NOTE: allContentItems should now have updated data after the progress refresh and wait
      const nextItem = getNextContentItem(activeFile, allContentItems);
      
      console.log("🔍 handleNext - Next item from getNextContentItem (after progress refresh):", {
        nextItemTitle: nextItem?.title,
        nextItemLocked: nextItem?.locked,
        nextItemFileIsLocked: nextItem?.file?.isLocked,
        nextItemLessonSlug: nextItem?.lesson?.slug,
        allContentItemsLength: allContentItems.length,
        currentIndex: allContentItems.findIndex(item => item.id === activeFile.id),
        hierarchicalProgressUpdated: !!hierarchicalProgress,
      });

      if (!nextItem) {
        // We're at the end of the course content
        // Check if post-assessment is required and completed
        const hasPostAssessment = postAssessmentStatus?.hasPostAssessment;
        const postAssessmentCompleted = postAssessmentStatus?.isCompleted ?? true;
        
        if (hasPostAssessment && !postAssessmentCompleted) {
          // All lessons done but post-assessment not completed
          console.log("📝 All lessons completed, but post-assessment required");
          toast.info("Post-Assessment Required", {
            description: "Complete the post-assessment to finish the course.",
            action: postAssessmentStatus.examId ? {
              label: "Take Post-Assessment",
              onClick: () => {
                router.push(`/exam/${postAssessmentStatus.examId}`);
              },
            } : undefined,
          });
          return;
        }
        
        // Course is fully completed (all lessons + post-assessment if required)
        console.log("🎉 Course completed!");
        toast.success("Congratulations! You have completed the course.");
        router.push(`/courses/`);
        return;
      }

      // Check if we're moving to a different lesson or module
      const isMovingToNextLesson =
        nextItem.lesson?.slug !== activeFile.lesson?.slug;
      const isMovingToNextModule =
        nextItem.lesson?.moduleSlug !== activeFile.lesson?.moduleSlug;

      console.log("🔍 Navigation lock check:", {
        currentLesson: activeFile.lesson?.slug,
        currentModule: activeFile.lesson?.moduleSlug,
        nextLesson: nextItem.lesson?.slug,
        nextModule: nextItem.lesson?.moduleSlug,
        isMovingToNextLesson,
        isMovingToNextModule,
        nextItemFileLocked: nextItem.file?.isLocked,
        nextItemLocked: nextItem.locked,
        nextItemFull: {
          id: nextItem.id,
          title: nextItem.title,
          file: nextItem.file,
          locked: nextItem.locked,
        },
      });

      // Skip lock check for first lesson of first module (always unlocked)
      const isNextItemFirstLesson = courseContent?.modules?.[0]?.lessons?.[0]?.slug === nextItem.lesson?.slug;
      
      // CRITICAL: If we just completed a file and we're moving to a different lesson,
      // skip the lock check entirely - user is actively progressing through the course
      const isMovingToDifferentLesson = activeFile?.lesson?.slug !== nextItem.lesson?.slug;
      const shouldSkipLockCheck = justCompletedAFile && isMovingToDifferentLesson;
      
      // CRITICAL: Check lock status using FRESH progress data fetched directly from API
      // Don't rely on context state which may not have updated yet
      let isNextItemActuallyLocked = false;
      
      // Skip lock check if we just completed a file and are moving forward
      if (shouldSkipLockCheck) {
        console.log("🚀 SKIPPING lock check - user just completed file and moving to next lesson:", {
          currentLesson: activeFile?.lesson?.slug,
          nextLesson: nextItem.lesson?.slug,
          justCompletedFile: justCompletedAFile,
          isMovingToDifferentLesson,
        });
        isNextItemActuallyLocked = false; // Allow navigation
      } else if (!isNextItemFirstLesson && nextItem.lesson?.slug) {
        // Check lock status directly from fresh progress data we just fetched
        // This avoids relying on React context state which may not have updated yet
        let isNextLessonUnlocked = false;
        
        if (freshHierarchicalProgress?.modules) {
          // Find the module containing the next lesson
          console.log("🔍 Searching for next lesson in fresh progress:", {
            nextLessonSlug: nextItem.lesson?.slug,
            nextModuleSlug: nextItem.lesson?.moduleSlug,
            availableModules: freshHierarchicalProgress.modules.map((m: any) => ({
              moduleSlug: m.moduleSlug,
              lessonsCount: m.lessons?.length || 0,
              lessonSlugs: m.lessons?.map((l: any) => l.lessonSlug) || [],
            })),
          });
          
          for (const module of freshHierarchicalProgress.modules) {
            const lesson = module.lessons?.find(
              (l: any) => l.lessonSlug === nextItem.lesson?.slug
            );
            
            if (lesson) {
              console.log("✅ Found next lesson in fresh progress:", {
                lessonSlug: lesson.lessonSlug,
                moduleSlug: module.moduleSlug,
                completionStatus: lesson.completionStatus,
                progressPercentage: lesson.progressPercentage,
              });
              // Check if this is the first lesson of the first module
              if (
                module.moduleSlug === freshHierarchicalProgress.modules[0]?.moduleSlug &&
                module.lessons[0]?.lessonSlug === nextItem.lesson?.slug
              ) {
                isNextLessonUnlocked = true;
                break;
              }
              
              // Check if previous lesson in the same module is completed
              const lessonIndex = module.lessons?.findIndex(
                (l: any) => l.lessonSlug === nextItem.lesson?.slug
              ) ?? -1;
              
              console.log("🔍 Lesson index in module:", {
                nextLessonSlug: nextItem.lesson?.slug,
                moduleSlug: module.moduleSlug,
                lessonIndex,
                totalLessons: module.lessons?.length || 0,
              });
              
              if (lessonIndex > 0) {
                const previousLesson = module.lessons[lessonIndex - 1];
                
                // Also check the current lesson we just completed a file in
                const currentLessonSlug = activeFile?.lesson?.slug;
                const currentLessonInProgress = currentLessonSlug 
                  ? module.lessons?.find((l: any) => l.lessonSlug === currentLessonSlug)
                  : null;
                
                console.log("🔍 Checking both current and previous lesson:", {
                  currentLessonSlug,
                  currentLessonStatus: currentLessonInProgress?.completionStatus,
                  currentLessonProgress: currentLessonInProgress?.progressPercentage,
                  currentLessonFilesCompleted: currentLessonInProgress?.files?.filter((f: any) => f.completed).length,
                  currentLessonTotalFiles: currentLessonInProgress?.files?.length,
                  previousLessonSlug: previousLesson.lessonSlug,
                  previousLessonStatus: previousLesson.completionStatus,
                  previousLessonProgress: previousLesson.progressPercentage,
                });
                
                // Check if previous lesson is completed - multiple ways:
                // 1. Lesson completionStatus is "completed"
                // 2. Lesson progressPercentage is 100%
                // 3. All files in the lesson are completed (even if lesson status is "in_progress")
                let isPreviousCompleted = 
                  previousLesson.completionStatus === "completed" ||
                  previousLesson.progressPercentage === 100;
                
                // CRITICAL: Also check if all files are completed (lesson might be "in_progress" but all files done)
                if (!isPreviousCompleted && previousLesson.files && Array.isArray(previousLesson.files)) {
                  const allFilesCompleted = previousLesson.files.every(
                    (file: any) => file.completed === true
                  );
                  if (allFilesCompleted && previousLesson.files.length > 0) {
                    isPreviousCompleted = true;
                    console.log("🔓 Previous lesson has all files completed, treating as completed:", {
                      previousLessonSlug: previousLesson.lessonSlug,
                      filesCount: previousLesson.files.length,
                      completedFiles: previousLesson.files.filter((f: any) => f.completed).length,
                    });
                  }
                }
                
                // SPECIAL CASE: If the current lesson we just completed a file in IS the previous lesson,
                // and we're moving to a different lesson, be more lenient with the check
                // Since we just completed a file, the lesson is clearly in progress
                if (!isPreviousCompleted && currentLessonSlug === previousLesson.lessonSlug && isMovingToNextLesson) {
                  // Find the current lesson in the manifest to get total file count
                  let totalFilesInLesson = 0;
                  if (courseContent?.modules) {
                    for (const manifestModule of courseContent.modules) {
                      const manifestLesson = manifestModule.lessons?.find(
                        (l: any) => l.slug === currentLessonSlug
                      );
                      if (manifestLesson) {
                        totalFilesInLesson = manifestLesson.files?.length || 0;
                        break;
                      }
                    }
                  }
                  
                  // Count completed files in fresh progress
                  const completedFilesInProgress = currentLessonInProgress?.files?.filter(
                    (f: any) => f.completed === true
                  ).length || 0;
                  
                  // Check if all files in progress are completed
                  const allFilesInProgressCompleted = currentLessonInProgress?.files?.every(
                    (f: any) => f.completed === true
                  ) && (currentLessonInProgress?.files?.length || 0) > 0;
                  
                  // CRITICAL: We just completed a file, so if completedFiles + 1 >= totalFiles,
                  // we just completed the last file in the lesson
                  const justCompletedLastFile = totalFilesInLesson > 0 && 
                    (completedFilesInProgress + 1 >= totalFilesInLesson);
                  
                  // Also check: if the lesson has progress (not "not_started") and we're actively moving forward,
                  // allow navigation (user is progressing through the course)
                  const lessonHasProgress = currentLessonInProgress?.completionStatus !== "not_started" ||
                    (currentLessonInProgress?.progressPercentage || 0) > 0 ||
                    completedFilesInProgress > 0;
                  
                  // CRITICAL: If we detected that we just completed the last file, allow navigation
                  // This is the most reliable check since we know from the manifest which file is last
                  if (justCompletedLastFileInLesson) {
                    isPreviousCompleted = true;
                    console.log("🔓 SPECIAL CASE: Just completed LAST file in current lesson - allowing navigation:", {
                      currentLessonSlug,
                      justCompletedLastFileInLesson: true,
                      detectedFromManifest: true,
                    });
                  }
                  // Also allow navigation if:
                  // 1. All files in progress are completed, OR
                  // 2. We just completed the last file (completed + 1 >= total), OR
                  // 3. Lesson has any progress and we're moving forward (user is actively progressing)
                  else if (allFilesInProgressCompleted || justCompletedLastFile || (lessonHasProgress && completedFilesInProgress > 0)) {
                    isPreviousCompleted = true;
                    console.log("🔓 SPECIAL CASE: Just completed file in current lesson (previous to next) - allowing navigation:", {
                      currentLessonSlug,
                      totalFilesInManifest: totalFilesInLesson,
                      completedFilesInProgress,
                      allFilesInProgressCompleted,
                      justCompletedLastFile,
                      lessonHasProgress,
                      isMovingToNextLesson,
                      reason: allFilesInProgressCompleted ? "all_files_completed" : 
                              justCompletedLastFile ? "just_completed_last_file" : 
                              "lesson_has_progress",
                    });
                  } else {
                    console.log("⚠️ Current lesson not yet complete - blocking navigation:", {
                      currentLessonSlug,
                      totalFilesInManifest: totalFilesInLesson,
                      completedFilesInProgress,
                      needsMoreFiles: totalFilesInLesson - completedFilesInProgress - 1,
                      lessonStatus: currentLessonInProgress?.completionStatus,
                      justCompletedLastFileInLesson,
                    });
                  }
                }
                
                isNextLessonUnlocked = isPreviousCompleted;
                console.log("🔓 Lock check from fresh data - previous lesson status:", {
                  previousLessonSlug: previousLesson.lessonSlug,
                  completionStatus: previousLesson.completionStatus,
                  progressPercentage: previousLesson.progressPercentage,
                  hasFiles: !!previousLesson.files,
                  filesCount: previousLesson.files?.length || 0,
                  allFilesCompleted: previousLesson.files?.every((f: any) => f.completed) || false,
                  isPreviousCompleted,
                  isNextLessonUnlocked,
                });
                break;
              }
              
              // First lesson of a module (but not first module) - check if previous module is completed
              if (lessonIndex === 0) {
                const moduleIndex = freshHierarchicalProgress.modules.findIndex(
                  (m: any) => m.moduleSlug === module.moduleSlug
                );
                if (moduleIndex > 0) {
                  const previousModule = freshHierarchicalProgress.modules[moduleIndex - 1];
                  const isPreviousModuleCompleted = 
                    previousModule.completionStatus === "completed" ||
                    previousModule.completedLessons === previousModule.totalLessons;
                  isNextLessonUnlocked = isPreviousModuleCompleted;
                  console.log("🔓 Lock check from fresh data - previous module status:", {
                    previousModuleSlug: previousModule.moduleSlug,
                    completionStatus: previousModule.completionStatus,
                    completedLessons: previousModule.completedLessons,
                    totalLessons: previousModule.totalLessons,
                    isPreviousModuleCompleted,
                  });
                }
                break;
              }
            }
          }
        } else {
          // Fallback to context-based check if fresh data not available
          console.warn("⚠️ No fresh progress data available, falling back to context check");
          isNextLessonUnlocked = isLessonUnlocked(nextItem.lesson.slug, courseContent);
        }
        
        console.log("🔓 Lock check using FRESH API data (not context state):", {
          nextLessonSlug: nextItem.lesson?.slug,
          nextModuleSlug: nextItem.lesson?.moduleSlug,
          isUnlocked: isNextLessonUnlocked,
          isNextItemFirstLesson,
          usedFreshData: !!freshHierarchicalProgress,
          // Show what allContentItems says (might be stale)
          allContentItemsSaysLocked: nextItem.file?.isLocked || nextItem.locked,
        });
        
        // If the lesson is not unlocked according to fresh progress data, block navigation
        if (!isNextLessonUnlocked) {
          isNextItemActuallyLocked = true;
          console.warn("⚠️ Lesson still locked according to fresh progress data");
        }
      } else if (!isNextItemFirstLesson) {
        // Fallback: if no lesson slug, check the allContentItems lock status
        // But this should be rare
        isNextItemActuallyLocked = nextItem.file?.isLocked || nextItem.locked;
      }
      
      // CRITICAL: Only proceed with navigation if content is unlocked
      // This prevents setting activeFileIndex which would trigger sidebar expansion
      if (isNextItemActuallyLocked) {
        console.error("🔒 BLOCKED: Next content is locked - PREVENTING NAVIGATION:", {
          title: nextItem.title,
          lessonSlug: nextItem.lesson?.slug,
          filePath: nextItem.file?.path,
          isLocked: nextItem.file?.isLocked,
          locked: nextItem.locked,
          note: "State was NOT updated to prevent sidebar expansion",
        });
        toast.error("This content is locked. Complete all previous lessons to unlock it.");
        return;
      }

      console.log("✅ Navigation check passed - content is unlocked");

      // Navigate to the next item
      const nextItemIndex = allContentItems.findIndex(
        (item) =>
          item.id === nextItem.id ||
          (item.file?.path === nextItem.file?.path &&
            item.title === nextItem.title)
      );

      if (nextItemIndex === -1) {
        console.error("Could not find next item index");
        toast.error("Navigation error: Could not find next content");
        return;
      }

      // CRITICAL: Set flag to skip lock check in fetchContent when we just completed a file
      // This prevents the "Content is locked" error when navigating after completing a file
      if (justCompletedAFile && isMovingToDifferentLesson) {
        justCompletedFileAndNavigatedRef.current = true;
        console.log("🚀 Set flag to skip lock check in fetchContent - just completed file and navigating");
      }

      console.log("🎯 Navigating to next content item:", {
        index: nextItemIndex,
        title: nextItem.title,
        lessonSlug: nextItem.lesson?.slug,
        isMovingToNextLesson,
        hasFile: !!nextItem.file,
        filePath: nextItem.file?.path,
      });

      // Ensure moduleSlug is preserved in the lesson object
      const lessonWithModuleSlug = {
        ...nextItem.lesson,
        moduleSlug: nextItem.lesson?.moduleSlug || "default-module",
      };

      console.log("🔍 Setting activeFile with lesson:", {
        lessonSlug: lessonWithModuleSlug?.slug,
        moduleSlug: lessonWithModuleSlug?.moduleSlug,
        hasModuleSlug: !!lessonWithModuleSlug?.moduleSlug,
      });

      setActiveFile({
        id: nextItem.id,
        title: nextItem.title,
        type: nextItem.type as "reading" | "video" | "assignment" | "exam",
        duration: nextItem.duration,
        completed: false,
        locked: false,
        active: true,
        file: nextItem.file,
        lesson: lessonWithModuleSlug,
      });
      setActiveFileIndex(nextItemIndex);

      // Show appropriate success message
      if (isMovingToNextLesson) {
        toast.success("Moving to next lesson.");
      } else {
        toast.success("Moving to next content.");
      }

      console.log("✅ Navigation complete - activeFile and index updated");
      console.log(
        "✅ useEffect should now trigger to load content for:",
        nextItem.title
      );

      // Final progress refresh to ensure sidebar is fully synced
      console.log("🔄 Final progress refresh after navigation");
      await refreshAllProgress();
      console.log(
        "✅ Final progress refresh complete - sidebar should be updated"
      );
    } catch (error) {
      console.error("Error handling next navigation:", error);
      toast.error("Failed to navigate. Please try again.");
    }
  };

  const handlePrevious = () => {
    if (canGoPrevious && allContentItems[activeFileIndex - 1]) {
      const previousItem = allContentItems[activeFileIndex - 1];

      // Ensure moduleSlug is preserved in the lesson object
      const previousLessonWithModuleSlug = {
        ...previousItem.lesson,
        moduleSlug: previousItem.lesson?.moduleSlug || "default-module",
      };

      setActiveFile({
        id: previousItem.id,
        title: previousItem.title,
        type: previousItem.type as "reading" | "video" | "assignment" | "exam",
        duration: previousItem.duration,
        completed: false,
        locked: false,
        active: true,
        file: previousItem.file, // Pass the file reference
        lesson: previousLessonWithModuleSlug, // Pass the lesson reference with moduleSlug
      });
      setActiveFileIndex(activeFileIndex - 1);
      console.log(
        "Navigating to previous item:",
        previousItem.title,
        "with file:",
        previousItem.file
      );
    }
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
        isLastItem={(() => {
          if (activeFileIndex >= allContentItems.length - 1) {
            const currentLesson = activeFile?.lesson;
            if (currentLesson && courseContent?.modules) {
              const lastModule =
                courseContent.modules[courseContent.modules.length - 1];
              const lastLesson =
                lastModule?.lessons?.[lastModule.lessons.length - 1];
              return (
                currentLesson.slug === lastLesson?.slug &&
                currentLesson.moduleSlug === lastModule?.slug
              );
            }
          }
          return false;
        })()}
      />
      {!isQuizTaking && !isFocusMode && <CourseInfoSidebar />}
    </div>
  );
}

// Main export component with UnifiedProgressProvider wrapper
export default function CourseContentPage() {
  const [wrapperRefreshFn, setWrapperRefreshFn] = useState<
    (() => Promise<void>) | null
  >(null);
  return (
    <CourseContentPageInner
      wrapperRefreshFn={wrapperRefreshFn}
      setWrapperRefreshFn={setWrapperRefreshFn}
    />
  );
}
