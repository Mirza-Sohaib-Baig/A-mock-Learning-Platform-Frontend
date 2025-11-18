"use client";

import { useCourseContentState } from "@/hooks/use-course-content-state";
import { usePostAssessmentStatus } from "@/hooks/use-post-assessment-status";
import {
    getAllContentItems,
    getNextContentItem,
    loadLessonContent,
} from "@/lib/course-content-utils";
import { findNextLessonToComplete } from "@/lib/course-resume-utils";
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
  
  // Debug: Log what we're getting from the Zustand store
  console.log("🔍 MAIN PAGE - Course content from Zustand store:", {
    hasCourseContent: !!courseContent,
    courseContentType: typeof courseContent,
    courseContentKeys: courseContent ? Object.keys(courseContent) : [],
    hasModules: !!courseContent?.modules,
    modulesCount: courseContent?.modules?.length || 0,
    modules: courseContent?.modules?.map((m: any) => ({
      slug: m.slug,
      title: m.title,
      lessonsCount: m.lessons?.length || 0,
      lessons: m.lessons?.map((l: any) => ({
        slug: l.slug,
        title: l.title,
        filesCount: l.files?.length || 0,
        files: l.files?.map((f: any) => ({
          path: f.path,
          title: f.title,
          type: f.type
        })) || []
      })) || []
    })) || []
  });
  const { isFocusMode, setIsFocusMode } = useFocusMode();
  const { setCurrentLesson, courseProgress, refreshCourseProgress } =
    useUnifiedProgress();
  const params = useParams();
  const urlCourseId = params.courseId as string;
  
  // Check post-assessment status
  const { data: postAssessmentStatus } = usePostAssessmentStatus(urlCourseId);
  const [contentData, setContentData] = useState<any>(null);
  const [loading, setLoading] = useState(true); // Start with loading true
  const [isInitialized, setIsInitialized] = useState(false);
  const [isQuizTaking, setIsQuizTaking] = useState(false);
  const router = useRouter();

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
    console.log("🔍 getAllContentItems called with courseContent:", {
      hasCourseContent: !!courseContent,
      courseContentType: typeof courseContent,
      courseContentKeys: courseContent ? Object.keys(courseContent) : [],
      hasModules: !!courseContent?.modules,
      modulesCount: courseContent?.modules?.length || 0,
      modules: courseContent?.modules?.map((m: any) => ({
        slug: m.slug,
        title: m.title,
        lessonsCount: m.lessons?.length || 0,
        lessons: m.lessons?.map((l: any) => ({
          slug: l.slug,
          title: l.title,
          filesCount: l.files?.length || 0,
          files: l.files?.map((f: any) => ({
            path: f.path,
            title: f.title,
            type: f.type
          })) || []
        })) || []
      })) || []
    });
    
    const items = getAllContentItems(courseContent);
    console.log(
      "All content items:",
      items.map((item) => ({
        id: item.id,
        title: item.title,
        type: item.type,
        hasFile: !!item.file,
        lessonSlug: item.lesson?.slug,
        moduleSlug: item.lesson?.moduleSlug,
      }))
    );
    return items;
  }, [courseContent]);

  // Force refresh course progress when page loads
  useEffect(() => {
    if (urlCourseId) {
      console.log("Page loaded, refreshing course progress for:", urlCourseId);
      refreshCourseProgress();
    }
  }, [urlCourseId, refreshCourseProgress]);

  // Manage overall loading state - only turn off loading when everything is ready
  useEffect(() => {
    const isEverythingReady =
      !progressLoading && // Progress data is loaded
      (hierarchicalProgress || progress) && // Progress is available (hierarchical or detailed)
      allContentItems.length > 0 && // Content items are available
      activeFile && // Active file is set
      isInitialized; // Initialization is complete

    console.log("🔍 Loading state check:", {
      progressLoading,
      hasCourseProgress: !!courseProgress,
      hasHierarchicalProgress: !!hierarchicalProgress,
      hasProgress: !!progress,
      allContentItemsLength: allContentItems.length,
      hasActiveFile: !!activeFile,
      isInitialized,
      isEverythingReady,
    });

    if (isEverythingReady && loading) {
      console.log("✅ Everything ready, turning off loading");
      setLoading(false);
    } else if (!isEverythingReady && !loading) {
      console.log("⏳ Not everything ready, keeping loading on");
      setLoading(true);
    }
  }, [
    progressLoading,
    courseProgress,
    hierarchicalProgress,
    progress,
    allContentItems.length,
    activeFile,
    isInitialized,
    loading,
  ]);

  // Note: Initial lesson navigation is now handled by the CourseContentPageWrapper component

  // Determine navigation state using progress API
  const canGoNext = useMemo(() => {
    console.log("🔍 DEBUG canGoNext calculation:", {
      activeFileIndex,
      totalItems: allContentItems.length,
      activeFile: activeFile?.title,
      summary: !!summary,
      lessonProgress: summary?.lessonProgress,
      detailedProgress: !!progress,
      unifiedLessons: progress?.unifiedLessons?.length,
      hierarchicalProgress: !!unifiedProgress?.hierarchicalProgress,
    });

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

    console.log("🔍 Lesson comparison:", {
      currentLessonSlug,
      nextLessonSlug,
      isSameLesson: currentLessonSlug === nextLessonSlug,
    });

    // If moving to a different lesson, check if next lesson should be accessible
    if (currentLessonSlug !== nextLessonSlug) {
      console.log("🔍 Moving to different lesson, checking if accessible");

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

      console.log("📚 All lessons from manifest:", allLessonSlugs);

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

      console.log("🔍 Navigation - Cross-lesson navigation check:", {
        currentLessonSlug,
        nextLessonSlug,
        currentLessonIndex,
        nextLessonIndex,
        isSequentialNextLesson,
        isNextLessonUnlocked,
        hasCourseContent: !!courseContent,
        canGoNext: finalDecision,
      });

      // Allow navigation if:
      // 1. Next lesson is the immediate sequential next lesson (will be unlocked when current is completed)
      // 2. OR next lesson is already unlocked (lesson has been accessed before)
      return finalDecision;
    }

    // If staying in the same lesson, allow navigation to next content within that lesson
    // The lesson will be marked as completed when the user clicks "Next", not before
    console.log("🔍 Navigation - Staying in same lesson:", {
      currentLessonSlug,
      nextLessonSlug,
      message: "Allowing navigation within the same lesson",
      canGoNext: true,
    });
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

  // Fetch content when activeFile changes
  useEffect(() => {
    console.log("🔄 Content loading useEffect triggered");
    console.log("📍 activeFile:", activeFile?.title);
    console.log("📍 hasFile:", !!activeFile?.file);
    console.log("📍 urlCourseId:", urlCourseId);

    const fetchContent = async () => {
      if (!activeFile || !urlCourseId) {
        console.log("Missing activeFile or urlCourseId:", {
          activeFile,
          urlCourseId,
        });
        return;
      }

      console.log("📥 Fetching content for activeFile:", {
        title: activeFile.title,
        type: activeFile.type,
        filePath: activeFile.file?.path,
        lessonSlug: activeFile.lesson?.slug,
      });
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
        console.error("Error fetching content:", error);
        
        // Check if error is 403 Forbidden (pre-assessment not completed)
        if (error?.response?.status === 403 || error?.status === 403) {
          const errorMessage = error?.response?.data?.message || error?.message || "";
          if (errorMessage.includes("pre-assessment") || errorMessage.includes("pre assessment")) {
            // Show toast with link to pre-assessment
            toast.error("Pre-Assessment Required", {
              description: "Please complete the pre-assessment before accessing course content.",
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
          }
        }
        
        setContentData({ error: "Failed to load content" });
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [activeFile, urlCourseId, courseContent]);

  // Find resume point and set initial content
  useEffect(() => {
    console.log("🔍 MAIN PAGE - Resume effect triggered:", {
      hasActiveFile: !!activeFile,
      allContentItemsLength: allContentItems.length,
      hasCourseProgress: !!courseProgress,
      hasCourseContent: !!courseContent,
      courseProgressData: courseProgress,
      progressLoading: progressLoading,
      activeFileIndex: activeFileIndex,
      timestamp: new Date().toISOString(),
    });

    // Debug: Log the exact lesson progress data
    if (courseProgress?.lessonProgress) {
      console.log("📊 LESSON PROGRESS DATA:", courseProgress.lessonProgress);
      const completedLessons = Object.entries(courseProgress.lessonProgress)
        .filter(([_, progress]) => progress.completionStatus === "completed")
        .map(([slug, _]) => slug);
      console.log("✅ COMPLETED LESSONS:", completedLessons);
    }

    // Simple logic: if no active file and we have data, select the resume point
    // BUT: Don't reset if we're already initialized (prevents quiz state reset)
    // Use hierarchicalProgress or progress instead of courseProgress (summary API is disabled)
    const hasProgressData = hierarchicalProgress || progress || courseProgress;
    if (
      !activeFile &&
      allContentItems.length > 0 &&
      hasProgressData &&
      !isInitialized
    ) {
      console.log("🎯 MAIN PAGE - Selecting resume point (initial load)");

      // Check if there's any progress at all (safely check courseProgress)
      const hasAnyProgress =
        courseProgress?.lessonProgress &&
        Object.keys(courseProgress.lessonProgress).length > 0;
      console.log("🔍 MAIN PAGE - Progress check:", {
        hasAnyProgress,
        lessonProgressKeys: courseProgress?.lessonProgress
          ? Object.keys(courseProgress.lessonProgress)
          : [],
        overallCompletionStatus: courseProgress?.overallCompletionStatus,
        hasHierarchicalProgress: !!hierarchicalProgress,
        hasProgress: !!progress,
      });

      // Debug: Log the data being passed to the resume function
      console.log("🎯 MAIN PAGE - Data being passed to resume function:", {
        courseProgress: courseProgress ? {
          id: courseProgress.id,
          courseId: courseProgress.courseId,
          overallCompletionStatus: courseProgress.overallCompletionStatus,
          completedLessons: courseProgress.completedLessons,
          totalLessons: courseProgress.totalLessons,
          lessonProgressKeys: Object.keys(courseProgress.lessonProgress || {}),
          currentLessonSlug: courseProgress.currentLessonSlug,
          lessonProgress: courseProgress.lessonProgress
        } : null,
        progress: progress ? {
          courseId: progress.courseId,
          totalLessons: progress.totalLessons,
          completedLessons: progress.completedLessons,
          unifiedLessonsCount: progress.unifiedLessons?.length || 0,
          unifiedLessons: progress.unifiedLessons?.map((l: any) => ({
            lessonSlug: l.lessonSlug,
            completionStatus: l.completionStatus
          })) || []
        } : null,
        hierarchicalProgress: hierarchicalProgress ? {
          courseId: hierarchicalProgress.courseId,
          overallCompletionStatus: hierarchicalProgress.overallCompletionStatus,
          overallProgressPercentage: hierarchicalProgress.overallProgressPercentage,
          modulesCount: hierarchicalProgress.modules?.length || 0,
          modules: hierarchicalProgress.modules?.map((m: any) => ({
            moduleSlug: m.moduleSlug,
            completionStatus: m.completionStatus,
            lessonsCount: m.lessons?.length || 0,
            lessons: m.lessons?.map((l: any) => ({
              lessonSlug: l.lessonSlug,
              completionStatus: l.completionStatus
            })) || []
          })) || []
        } : null,
        allContentItemsCount: allContentItems.length,
        allContentItems: allContentItems.map((item, index) => ({
          index,
          id: item.id,
          title: item.title,
          lessonSlug: item.lesson?.slug,
          type: item.type
        }))
      });

      // Use the new smart resume function that finds the next lesson to complete
      const callId = Math.random().toString(36).substr(2, 9);
      console.log(`🎯 MAIN PAGE [${callId}] - Calling findNextLessonToComplete`);
      
      const resume = findNextLessonToComplete(
        courseProgress,
        allContentItems,
        progress,
        callId,
        hierarchicalProgress
      );

      console.log(`🎯 MAIN PAGE [${callId}] - Found resume point:`, resume);

      if (resume) {
        const resumeItem = allContentItems[resume.fileIndex];
        console.log("🎯 SMART RESUME - Resuming course from:", {
          lessonSlug: resume.lessonSlug,
          fileIndex: resume.fileIndex,
          reason: resume.reason,
          itemTitle: resumeItem?.title,
        });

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

        setActiveFile({
          id: resumeItem.id,
          title: resumeItem.title,
          type: resumeItem.type as "reading" | "video" | "assignment" | "exam",
          duration: resumeItem.duration,
          completed: false,
          locked: false,
          active: true,
          file: resumeItem.file,
          lesson: resumeLessonWithModuleSlug,
        });
        setActiveFileIndex(resume.fileIndex);
        setIsInitialized(true);
      } else {
        // Fallback to first item
        console.log("🎯 SMART RESUME - No resume point found, using first item");
        const firstItem = allContentItems[0];
        // Ensure moduleSlug is preserved in the lesson object
        const firstLessonWithModuleSlug = {
          ...firstItem.lesson,
          moduleSlug: firstItem.lesson?.moduleSlug || "default-module",
        };

        setActiveFile({
          id: firstItem.id,
          title: firstItem.title,
          type: firstItem.type as "reading" | "video" | "assignment" | "exam",
          duration: firstItem.duration,
          completed: false,
          locked: false,
          active: true,
          file: firstItem.file,
          lesson: firstLessonWithModuleSlug,
        });
        setActiveFileIndex(0);
        setIsInitialized(true);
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
      console.log("⏳ MAIN PAGE - Waiting for data:", {
        hasActiveFile: !!activeFile,
        allContentItemsLength: allContentItems.length,
        hasCourseProgress: !!courseProgress,
        hasHierarchicalProgress: !!hierarchicalProgress,
        hasProgress: !!progress,
        hasProgressData: !!hasProgressData,
        isInitialized,
      });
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

    try {
      // Track current file completion before navigating to next content
      console.log("🔄 Tracking current file completion before navigation");

      if (activeFile) {
        // Generate file ID for tracking
        const fileId =
          activeFile.id ||
          `${activeFile.type}_${activeFile.lesson?.slug}_${activeFile.title
            .replace(/\s+/g, "_")
            .toLowerCase()}`;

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

          // Refresh progress data to sync frontend with backend
          console.log("🔄 Refreshing progress data after file completion");
          await refreshAllProgress();
          console.log("✅ Progress data refreshed successfully");
        } catch (error) {
          console.error("❌ Failed to track current file completion:", error);
          // Continue with navigation even if tracking fails
        }
      }

      // Get the next content item (could be next file in same lesson or first file of next lesson)
      const nextItem = getNextContentItem(activeFile, allContentItems);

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

      // Check if we're moving to a different lesson
      const isMovingToNextLesson =
        nextItem.lesson?.slug !== activeFile.lesson?.slug;

      if (isMovingToNextLesson) {
        // Check if the next lesson is unlocked
        const isNextLessonUnlocked = isLessonUnlocked(
          nextItem.lesson?.slug,
          courseContent
        );
        console.log("🔓 Is next lesson unlocked?", isNextLessonUnlocked);

        if (!isNextLessonUnlocked) {
          console.log("🔒 Next lesson is locked:", nextItem.lesson?.slug);
          toast.info(
            "Complete all lessons in the current module to unlock the next module"
          );
          return;
        }
      }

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
