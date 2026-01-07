"use client";

import {
    useUnifiedCourseAnalytics,
    useUnifiedCourseProgress,
    useUnifiedLessonProgress,
    useUnifiedVideoProgress,
} from "@/hooks/use-unified-progress";
import {
    CourseProgressDetail,
    ProgressUpdateRequest,
    courseProgressAPI,
} from "@/services/course-progress-api";
import {
    LessonProgressData,
    LessonProgressUpdateRequest,
    UnifiedCourseProgress,
    VideoProgressRequest,
} from "@/services/unified-progress-api";
import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import { toast } from "sonner";

interface UnifiedProgressContextType {
  // Course-level progress (from unified-progress API)
  courseProgress: UnifiedCourseProgress | null;
  courseProgressStats: {
    total: number;
    completed: number;
    inProgress: number;
    notStarted: number;
    completionRate: number;
    totalTimeSpent: number;
    averageScore: number;
  };

  // Detailed progress (from course-progress API)
  detailedProgress: CourseProgressDetail | null;
  isDetailedProgressLoading: boolean;

  // Hierarchical progress (placeholder until wired to API)
  hierarchicalProgress: any | null;
  isHierarchicalProgressLoading: boolean;

  // Current lesson progress
  currentLessonProgress: LessonProgressData | null;
  currentLessonSlug: string | null;

  // Loading and error states
  isLoading: boolean;
  error: string | null;

  // Actions
  updateLessonProgress: (
    updates: Partial<LessonProgressUpdateRequest>
  ) => Promise<void>;
  trackVideoProgress: (request: VideoProgressRequest) => Promise<void>;
  trackFileCompletion: (
    fileId: string,
    fileType: "video" | "reading" | "quiz" | "assignment",
    metadata?: any
  ) => Promise<void>;
  setCurrentLesson: (lessonSlug: string) => void;
  refreshCourseProgress: () => Promise<void>;
  refreshDetailedProgress: () => Promise<void>;
  refreshHierarchicalProgress: () => Promise<void>;
  refreshAllProgress: () => Promise<void>;
  clearError: () => void;

  // Lesson management functions
  isLessonUnlocked: (lessonSlug: string, manifest?: any) => boolean;
  getNextLessonToUnlock: () => string | null;
  getLastAccessedLesson: () => string | null;
  handleNextLesson: (
    currentLessonSlug: string,
    moduleSlug: string
  ) => Promise<string | null>;
  updateCourseProgress: (request: ProgressUpdateRequest) => Promise<void>;

  // Video tracking
  getVideoBookmark: (playbackId: string) => Promise<any>;
  setVideoBookmark: (
    playbackId: string,
    currentTime: number,
    duration: number
  ) => Promise<void>;
  getVideoAnalytics: (playbackId: string) => Promise<any>;

  // Analytics
  getLearningPathRecommendations: () => Promise<any>;
  getProgressHistory: (limit?: number) => Promise<any[]>;
  exportProgressData: () => Promise<any>;
}

const UnifiedProgressContext = createContext<
  UnifiedProgressContextType | undefined
>(undefined);

interface UnifiedProgressProviderProps {
  children: React.ReactNode;
  courseId: string;
}

export function UnifiedProgressProvider({
  children,
  courseId,
}: UnifiedProgressProviderProps) {
  const [currentLessonSlug, setCurrentLessonSlug] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);
  // Guard to prevent immediate downgrades or duplicate updates
  const recentUpdatesRef = React.useRef<
    Record<string, { lastCompletedAt?: number; lastPayload?: any }>
  >({});

  // Add detailed progress state - use ref to prevent losing data during re-renders
  const [detailedProgress, setDetailedProgress] =
    useState<CourseProgressDetail | null>(null);
  const [isDetailedProgressLoading, setIsDetailedProgressLoading] =
    useState(false);
  const detailedProgressRef = React.useRef<CourseProgressDetail | null>(null);

  // Add hierarchical progress state
  const [hierarchicalProgress, setHierarchicalProgress] = useState<any | null>(
    null
  );
  const [isHierarchicalProgressLoading, setIsHierarchicalProgressLoading] =
    useState(false);

  // Initialize hooks
  const {
    courseProgress,
    isLoading: courseLoading,
    error: courseError,
    fetchCourseProgress,
    updateLessonProgress: updateLesson,
    trackVideoProgress: trackVideo,
  } = useUnifiedCourseProgress(courseId);

  const {
    lessonProgress: currentLessonProgress,
    isLoading: lessonLoading,
    error: lessonError,
    updateProgress,
  } = useUnifiedLessonProgress(courseId, currentLessonSlug || undefined);

  const {
    trackProgress,
    getVideoBookmark: getBookmark,
    setVideoBookmark: setBookmark,
    getVideoAnalytics: getAnalytics,
    error: videoError,
  } = useUnifiedVideoProgress(courseId);

  const {
    getLearningPathRecommendations,
    getProgressHistory,
    exportProgressData,
    error: analyticsError,
  } = useUnifiedCourseAnalytics(courseId);

  // Detailed progress functions
  const fetchDetailedProgress = useCallback(async () => {
    if (!courseId) return;

    console.log("🔍 fetchDetailedProgress called for course:", courseId);
    setIsDetailedProgressLoading(true);
    try {
      const progress = await courseProgressAPI.getCourseProgress(courseId);
      console.log("✅ UnifiedProgressProvider - Detailed progress fetched:", {
        courseId: progress.courseId,
        totalLessons: progress.totalLessons,
        completedLessons: progress.completedLessons,
        unifiedLessonsCount: progress.unifiedLessons?.length,
        unifiedLessons: progress.unifiedLessons?.map((l: any) => ({
          slug: l.lessonSlug,
          status: l.completionStatus,
        })),
        FULL_LESSONS_DATA: progress.unifiedLessons,
      });

      // If unifiedLessons is empty or missing, log warning
      // DO NOT use summary API as fallback - it returns incorrect data
      if (!progress.unifiedLessons || progress.unifiedLessons.length === 0) {
        console.warn(
          "⚠️ No unifiedLessons in detailed progress - backend issue (summary API disabled)"
        );
      }

      // Always update to ensure latest data is reflected
      // Create a new object reference to trigger re-renders
      const updatedProgress = { ...progress, _timestamp: Date.now() };
      detailedProgressRef.current = updatedProgress;
      setDetailedProgress(updatedProgress);
      console.log(
        "✅ Detailed progress state updated successfully with timestamp:",
        updatedProgress._timestamp
      );
    } catch (err: any) {
      console.error("❌ Error fetching detailed progress:", err);
      setError(err.message || "Failed to fetch detailed progress");
      // DO NOT use summary API as fallback - it returns incorrect data
      console.warn(
        "🚫 Summary API fallback disabled - fix backend API instead"
      );
    } finally {
      setIsDetailedProgressLoading(false);
    }
  }, [courseId]);

  const refreshDetailedProgress = useCallback(async () => {
    await fetchDetailedProgress();
  }, [fetchDetailedProgress]);

  // Hierarchical progress functions
  const fetchHierarchicalProgress = useCallback(async () => {
    console.log(
      "🎯 fetchHierarchicalProgress called with courseId:",
      courseId,
      "type:",
      typeof courseId
    );

    if (!courseId) {
      console.warn("⚠️ Skipping hierarchical progress fetch - no courseId");
      return;
    }

    console.log("🔍 Fetching hierarchical progress for course:", courseId);
    console.log("📡 About to call API: /courses/" + courseId + "/progress");

    setIsHierarchicalProgressLoading(true);
    try {
      const progress = await courseProgressAPI.getHierarchicalProgress(
        courseId
      );
      console.log(
        "✅ UnifiedProgressProvider - Hierarchical progress fetched:",
        {
          courseId: progress.courseId,
          totalModules: progress.totalModules,
          totalLessons: progress.totalLessons,
          completedModules: progress.completedModules,
          completedLessons: progress.completedLessons,
          modulesCount: progress.modules?.length,
          overallStatus: progress.overallCompletionStatus,
        }
      );

      // Set the hierarchical progress state
      setHierarchicalProgress(progress);
      console.log("✅ Hierarchical progress state updated successfully");
    } catch (err: any) {
      console.error("❌ Error fetching hierarchical progress:", err);
      console.error("❌ Error details:", {
        message: err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        data: err.response?.data,
      });
      // Don't set error - this is optional for now
    } finally {
      setIsHierarchicalProgressLoading(false);
    }
  }, [courseId]);

  const refreshHierarchicalProgress = useCallback(async () => {
    await fetchHierarchicalProgress();
  }, [fetchHierarchicalProgress]);

  const refreshAllProgress = useCallback(async () => {
    await Promise.all([
      fetchCourseProgress(),
      fetchDetailedProgress(),
      fetchHierarchicalProgress(),
    ]);
  }, [fetchCourseProgress, fetchDetailedProgress, fetchHierarchicalProgress]);

  // Lesson management functions
  const isLessonUnlocked = useCallback(
    (lessonSlug: string, manifest?: any): boolean => {
      // Handle nested data structure: hierarchicalProgress.data.modules or hierarchicalProgress.modules
      const hierarchicalModules = hierarchicalProgress?.data?.modules || hierarchicalProgress?.modules || [];
      
      // Use hierarchical progress data if available (preferred)
      if (hierarchicalModules.length > 0) {
        // Find the lesson in the hierarchical progress data
        for (const module of hierarchicalModules) {
          const lesson = module.lessons?.find(
            (l: any) => l.lessonSlug === lessonSlug
          );
          if (lesson) {
            // Check if this is the first lesson in the first module (always unlocked)
            if (
              module.moduleSlug ===
                hierarchicalModules[0]?.moduleSlug &&
              module.lessons[0]?.lessonSlug === lessonSlug
            ) {
              return true;
            }

            // Check if previous lesson in the same module is completed
            const lessonIndex = module.lessons.findIndex(
              (l: any) => l.lessonSlug === lessonSlug
            );
            if (lessonIndex > 0) {
              const previousLesson = module.lessons[lessonIndex - 1];

              // Check if previous lesson is effectively completed
              let isPreviousLessonCompleted = false;
              if (previousLesson.completionStatus === "completed") {
                isPreviousLessonCompleted = true;
              } else if (previousLesson.progressPercentage === 100) {
                // If progress is 100%, check if all files are completed
                if (previousLesson.files && previousLesson.files.length > 0) {
                  isPreviousLessonCompleted = previousLesson.files.every(
                    (file: any) => file.completed === true
                  );
                } else {
                  // If no files array, 100% progress means completed
                  isPreviousLessonCompleted = true;
                }
              }

              return isPreviousLessonCompleted;
            }

            // First lesson of any module (but not first module) - check if previous module is completed
            if (
              lessonIndex === 0 &&
              module.moduleSlug !== hierarchicalModules[0]?.moduleSlug
            ) {
              const currentModuleIndex = hierarchicalModules.findIndex(
                (mod: any) => mod.moduleSlug === module.moduleSlug
              );
              const previousModule = currentModuleIndex > 0 
                ? hierarchicalModules[currentModuleIndex - 1]
                : null;

              if (previousModule) {
                const isPreviousModuleCompleted =
                  previousModule.completedLessons ===
                  previousModule.totalLessons;
                return isPreviousModuleCompleted;
              }
            }

            // If we found the lesson but it's not the first lesson and previous is not completed
            return false;
          }
        }
      }

      // Fallback to detailed progress if hierarchical progress is not available
      if (!detailedProgress) {
        // When no progress data, check manifest if provided to determine if it's the first lesson
        if (manifest) {
          // Check if this is the first lesson of the first module (always unlocked)
          const firstModule = manifest.modules?.[0];
          const firstLesson = firstModule?.lessons?.[0];
          if (firstLesson?.slug === lessonSlug) {
            return true; // First lesson is always unlocked
          }
          
          // Use courseProgressAPI with null progress (it handles this case)
          return courseProgressAPI.isLessonUnlocked(
            null as any,
            lessonSlug,
            manifest
          );
        }
        // If no manifest, assume first lesson is unlocked (safer default for new courses)
        // This prevents locking the first lesson when progress data hasn't loaded yet
        return true;
      }
      return courseProgressAPI.isLessonUnlocked(
        detailedProgress,
        lessonSlug,
        manifest
      );
    },
    [hierarchicalProgress, detailedProgress]
  );

  const getNextLessonToUnlock = useCallback((): string | null => {
    if (!detailedProgress) return null;
    return courseProgressAPI.getNextLessonToUnlock(detailedProgress);
  }, [detailedProgress]);

  const getLastAccessedLesson = useCallback((): string | null => {
    // Use hierarchical progress to find last accessed lesson
    if (hierarchicalProgress && hierarchicalProgress.modules) {
      let lastAccessedLesson: string | null = null;
      let lastAccessedTime: Date | null = null;

      // Find the most recently accessed lesson
      for (const module of hierarchicalProgress.modules) {
        if (module.lessons) {
          for (const lesson of module.lessons) {
            if (lesson.lastAccessed) {
              const accessedTime = new Date(lesson.lastAccessed);
              if (!lastAccessedTime || accessedTime > lastAccessedTime) {
                lastAccessedTime = accessedTime;
                lastAccessedLesson = lesson.lessonSlug;
              }
            }
          }
        }
      }

      return lastAccessedLesson;
    }

    // Fallback: return null if no hierarchical progress
    return null;
  }, [hierarchicalProgress]);

  const updateCourseProgress = useCallback(
    async (request: ProgressUpdateRequest) => {
      try {
        await courseProgressAPI.updateLessonProgress(request);
        // Refresh both progress sources after update
        await refreshAllProgress();
      } catch (err: any) {
        console.error("Error updating course progress:", err);
        setError(err.message || "Failed to update progress");
        throw err;
      }
    },
    [refreshAllProgress]
  );

  const handleNextLesson = useCallback(
    async (
      currentLessonSlug: string,
      moduleSlug: string
    ): Promise<string | null> => {
      try {
        // Mark current lesson as completed with timestamp
        await updateCourseProgress({
          courseId,
          lessonSlug: currentLessonSlug,
          moduleSlug,
          completionStatus: "completed",
          progressPercentage: 100,
          completedAt: new Date().toISOString(),
        });

        // IMPORTANT: getNextLessonToUnlock() relies on progress API which doesn't include lessons that haven't been started
        // This causes issues when trying to navigate from Module 1 to Module 2
        // Instead, return the currentLessonSlug and let the main page component handle finding the next lesson
        // using the manifest, which has all lessons
        console.log("UnifiedProgressProvider - Lesson marked as completed:", {
          lessonSlug: currentLessonSlug,
          moduleSlug,
          completedAt: new Date().toISOString(),
        });

        // Return current lesson slug - the page component will use the manifest to find the next lesson
        return currentLessonSlug;
      } catch (error) {
        console.error("Error handling next lesson:", error);
        throw error;
      }
    },
    [courseId, updateCourseProgress]
  );

  // Aggregate loading state
  const isLoading =
    courseLoading ||
    lessonLoading ||
    isDetailedProgressLoading ||
    isHierarchicalProgressLoading;

  // Fetch detailed progress and hierarchical progress on mount and when courseId changes
  useEffect(() => {
    console.log(
      "🎬 UnifiedProgressProvider useEffect triggered with courseId:",
      courseId
    );
    if (courseId) {
      console.log("✅ courseId is valid, fetching progress data...");
      fetchDetailedProgress();
      fetchHierarchicalProgress();
    } else {
      console.warn("⚠️ No courseId provided to UnifiedProgressProvider");
    }
  }, [courseId, fetchDetailedProgress, fetchHierarchicalProgress]);

  // Aggregate error state
  useEffect(() => {
    const errors = [
      courseError,
      lessonError,
      videoError,
      analyticsError,
    ].filter(Boolean);
    if (errors.length > 0) {
      setError(errors[0]);
    } else {
      setError(null);
    }
  }, [courseError, lessonError, videoError, analyticsError]);

  // Calculate course progress stats (using hierarchical progress as it's more reliable)
  const courseProgressStats = React.useMemo(() => {
    // Use hierarchical progress if available (more reliable than summary API)
    if (hierarchicalProgress) {
      return {
        total: hierarchicalProgress.totalLessons || 0,
        completed: hierarchicalProgress.completedLessons || 0,
        inProgress: hierarchicalProgress.inProgressLessons || 0,
        notStarted: hierarchicalProgress.notStartedLessons || 0,
        completionRate: hierarchicalProgress.overallProgressPercentage || 0,
        totalTimeSpent: hierarchicalProgress.totalTimeSpent || 0,
        averageScore: 0, // Calculate from lesson scores if needed
      };
    }

    // Fallback to summary API if hierarchical not available (though summary is disabled now)
    if (!courseProgress) {
      return {
        total: 0,
        completed: 0,
        inProgress: 0,
        notStarted: 0,
        completionRate: 0,
        totalTimeSpent: 0,
        averageScore: 0,
      };
    }

    return {
      total: courseProgress.totalLessons,
      completed: courseProgress.completedLessons,
      inProgress: courseProgress.inProgressLessons,
      notStarted: courseProgress.notStartedLessons,
      completionRate: courseProgress.overallProgressPercentage,
      totalTimeSpent: courseProgress.totalTimeSpent,
      averageScore: 0, // Calculate from lesson scores if needed
    };
  }, [hierarchicalProgress, courseProgress]);

  // Track individual file completion
  const trackFileCompletion = useCallback(
    async (
      fileId: string,
      fileType: "video" | "reading" | "quiz" | "assignment",
      metadata?: any
    ) => {
      try {
        if (!currentLessonSlug) {
          console.warn(
            "No current lesson slug available for file completion tracking"
          );
          return;
        }

        // Check if file is already completed to prevent duplicate tracking
        const currentProgress = hierarchicalProgress?.modules
          ?.flatMap((m: any) => m.lessons || [])
          .find((l: any) => l.lessonSlug === currentLessonSlug);

        // Check both old contentProgress and new files array structure
        let existingFileProgress = null;
        if (currentProgress?.contentProgress?.[fileId]) {
          existingFileProgress = currentProgress.contentProgress[fileId];
        } else if (
          currentProgress?.files &&
          Array.isArray(currentProgress.files)
        ) {
          // Check in the new files array structure
          existingFileProgress = currentProgress.files.find(
            (f: any) => f.filePath === fileId || f.fileTitle === fileId
          );
        }

        if (existingFileProgress?.completed) {
          console.log(
            "📁 File already completed, skipping duplicate tracking:",
            fileId
          );
          return;
        }

        console.log("📁 Tracking file completion:", {
          fileId,
          fileType,
          lessonSlug: currentLessonSlug,
          metadata,
          timestamp: new Date().toISOString(),
        });

        // Extract moduleSlug from fileId (file path) instead of current lesson progress
        // fileId format: "module-X/lesson-Y/filename.html" or "module-X/lesson-Y/filename"
        let moduleSlug: string | undefined = undefined;
        if (fileId && fileId.includes("/")) {
          const pathParts = fileId.split("/");
          if (pathParts.length >= 1 && pathParts[0]) {
            moduleSlug = pathParts[0]; // Extract "module-X" from the path
            // Validate that it looks like a module slug
            if (moduleSlug.startsWith("module-") || moduleSlug.match(/^module-\d+$/)) {
              console.log("✅ Extracted valid moduleSlug from fileId:", moduleSlug);
            } else {
              console.warn("⚠️ Extracted moduleSlug doesn't look valid:", moduleSlug);
              // Still use it if it's not "default-module"
              if (moduleSlug === "default-module") {
                moduleSlug = undefined;
              }
            }
          }
        }

        // Fallback 1: Check metadata for moduleSlug (passed from component)
        if (!moduleSlug && metadata?.moduleSlug) {
          moduleSlug = metadata.moduleSlug;
          console.log("📁 Using moduleSlug from metadata:", moduleSlug);
        }

        // Fallback 2: Use current lesson progress if fileId doesn't contain module info
        if (!moduleSlug && currentProgress?.moduleSlug) {
          moduleSlug = currentProgress.moduleSlug;
          console.log("📁 Using moduleSlug from current progress:", moduleSlug);
        }

        // Final validation - don't use "default-module" if we can't find a real one
        if (!moduleSlug || moduleSlug === "default-module") {
          console.error("❌ Cannot determine moduleSlug for file completion tracking:", {
            fileId,
            currentLessonSlug,
            currentProgressModuleSlug: currentProgress?.moduleSlug,
          });
          // For assignments, we should have the module in the path - this is an error
          if (fileType === "assignment") {
            throw new Error(
              `Cannot track assignment completion: moduleSlug is required but could not be extracted from fileId: ${fileId}`
            );
          }
          // For other file types, use default but log warning
          moduleSlug = "default-module";
          console.warn("⚠️ Using default-module as fallback - this may cause issues");
        }

        console.log("📁 Final moduleSlug for file completion:", {
          fileId,
          moduleSlug,
          currentLessonSlug,
          currentProgressModuleSlug: currentProgress?.moduleSlug,
        });

        await updateLesson({
          courseId,
          lessonSlug: currentLessonSlug,
          moduleSlug,
          contentProgress: {
            [fileId]: {
              type: fileType,
              completed: true,
              progressPercentage: 100,
              timeSpent: metadata?.timeSpent || 1,
              lastAccessed: new Date().toISOString(),
              score: metadata?.score,
              attempts: metadata?.attempts,
              bookmark: metadata?.bookmark,
            },
          },
        });

        console.log("✅ File completion tracked successfully:", fileId);

        // Refresh progress data to sync frontend with backend
        console.log(
          "🔄 Refreshing progress data after file completion API call"
        );
        await refreshAllProgress();
        console.log("✅ Progress data refreshed after file completion");
      } catch (error) {
        console.error("❌ Failed to track file completion:", error);
        setError("Failed to track file completion");
      }
    },
    [currentLessonSlug, hierarchicalProgress, courseId, updateLesson]
  );

  // Update lesson progress wrapper
  const updateLessonProgress = useCallback(
    async (updates: Partial<LessonProgressUpdateRequest>) => {
      try {
        console.log("📤 updateLessonProgress called with:", {
          currentLessonSlug,
          updates,
          timestamp: new Date().toISOString(),
        });

        const targetLesson = (updates.lessonSlug || currentLessonSlug) as
          | string
          | undefined;
        if (!targetLesson) {
          console.warn("No lesson slug available for progress update");
          return;
        }

        // Ensure moduleSlug is provided (required by backend)
        if (!updates.moduleSlug) {
          console.error(
            "❌ moduleSlug is required but not provided in updates"
          );
          throw new Error("moduleSlug is required for progress update");
        }

        // Determine existing status/progress from available sources
        // Priority: hierarchical > detailed progress (do NOT use summary API)
        const hierarchical = hierarchicalProgress?.modules
          ?.flatMap((m: any) => m.lessons || [])
          .find((l: any) => l.lessonSlug === targetLesson);
        const detailed = (
          detailedProgress || detailedProgressRef.current
        )?.unifiedLessons?.find((l: any) => l.lessonSlug === targetLesson);
        const existingStatus: any =
          hierarchical?.completionStatus || detailed?.completionStatus;
        const existingPct: number =
          hierarchical?.progressPercentage ?? detailed?.progressPercentage ?? 0;

        // Prevent downgrades: do not change completed -> in_progress/not_started
        const requestedStatus = updates.completionStatus;
        const requestedPct = updates.progressPercentage ?? existingPct;

        // Avoid immediate downgrade right after completion (in case of stale mounts)
        const recent = recentUpdatesRef.current[targetLesson];
        const justCompleted =
          recent?.lastCompletedAt && Date.now() - recent.lastCompletedAt < 3000; // 3s window

        if (
          (existingStatus === "completed" || justCompleted) &&
          requestedStatus &&
          requestedStatus !== "completed"
        ) {
          console.warn(
            "Skipping downgrade progress update for completed lesson:",
            targetLesson,
            updates
          );
          return;
        }

        // Skip no-op or regress percentage
        if (
          requestedStatus === "in_progress" &&
          (existingStatus === "in_progress" || existingStatus === "completed")
        ) {
          if (requestedPct <= existingPct) {
            console.warn("Skipping non-improving in_progress update:", {
              targetLesson,
              requestedPct,
              existingPct,
            });
            return;
          }
        }

        // Build the payload with all required fields
        const payload: LessonProgressUpdateRequest = {
          courseId,
          lessonSlug: targetLesson,
          moduleSlug: updates.moduleSlug,
          completionStatus: updates.completionStatus,
          progressPercentage: updates.progressPercentage,
          timeSpent: updates.timeSpent,
          score: updates.score,
          passed: updates.passed,
        };

        // Add completedAt timestamp if marking as completed
        if (updates.completionStatus === "completed") {
          payload.completedAt = new Date().toISOString();
          console.log("📅 Adding completedAt timestamp:", payload.completedAt);
        }

        console.log("📤 Sending payload to API:", payload);

        await updateProgress(payload);

        // Record completion timestamp
        if (payload.completionStatus === "completed") {
          recentUpdatesRef.current[targetLesson] = {
            ...(recentUpdatesRef.current[targetLesson] || {}),
            lastCompletedAt: Date.now(),
            lastPayload: payload,
          };
        } else {
          recentUpdatesRef.current[targetLesson] = {
            ...(recentUpdatesRef.current[targetLesson] || {}),
            lastPayload: payload,
          };
        }

        console.log("✅ Progress update API call completed");

        // CRITICAL: Refresh detailed progress after updating so locking logic uses latest data
        console.log("🔄 Refreshing detailed progress after lesson update");
        await refreshDetailedProgress();
        console.log("✅ Detailed progress refreshed");

        await fetchCourseProgress(); // Also refresh summary
        console.log("✅ Course summary refreshed");

        // Only show toast for meaningful updates (completion or significant progress milestones)
        // Don't show for initial "in_progress" 1% updates to prevent spam when switching courses
        const isCompletion = payload.completionStatus === "completed";
        const isSignificantProgress = payload.progressPercentage && 
          payload.progressPercentage >= 50 && 
          payload.progressPercentage < 100 &&
          payload.progressPercentage > (existingPct || 0);
        
        if (isCompletion) {
          toast.success("Lesson completed!");
        } else if (isSignificantProgress) {
          // Only show for progress milestones, not every update
          toast.success(`Progress: ${Math.round(payload.progressPercentage || 0)}%`);
        }
        // Silently handle initial "mark as started" (1% in_progress) updates
      } catch (err: any) {
        console.error("❌ Error updating lesson progress:", err);
        toast.error("Failed to update progress");
        throw err; // Re-throw to let the calling component handle it
      }
    },
    [
      currentLessonSlug,
      updateProgress,
      courseId,
      refreshDetailedProgress,
      fetchCourseProgress,
      hierarchicalProgress,
    ]
  );

  // Track video progress wrapper
  const trackVideoProgress = useCallback(
    async (request: VideoProgressRequest) => {
      try {
        await trackProgress(request);
      } catch (err: any) {
        console.error("Error tracking video progress:", err);
        toast.error("Failed to track video progress");
      }
    },
    [trackProgress]
  );

  // Set current lesson
  const setCurrentLesson = useCallback((lessonSlug: string) => {
    setCurrentLessonSlug(lessonSlug);
  }, []);

  // Refresh course progress
  const refreshCourseProgress = useCallback(async () => {
    try {
      await fetchCourseProgress();
    } catch (err: any) {
      console.error("Error refreshing course progress:", err);
      toast.error("Failed to refresh progress");
    }
  }, [fetchCourseProgress]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Context value
  const contextValue: UnifiedProgressContextType = React.useMemo(
    () => ({
      // Course-level progress (from unified-progress API)
      courseProgress,
      courseProgressStats,

      // Detailed progress (from course-progress API) - use ref as fallback to prevent undefined
      detailedProgress: detailedProgress || detailedProgressRef.current,
      hierarchicalProgress, // Hierarchical progress from course-progress API
      isDetailedProgressLoading,
      isHierarchicalProgressLoading,

      // Current lesson progress
      currentLessonProgress,
      currentLessonSlug,

      // Loading and error states
      isLoading,
      error,

      // Actions
      updateLessonProgress,
      trackVideoProgress,
      trackFileCompletion,
      setCurrentLesson,
      refreshCourseProgress,
      refreshDetailedProgress,
      refreshHierarchicalProgress,
      refreshAllProgress,
      clearError,

      // Lesson management functions
      isLessonUnlocked,
      getNextLessonToUnlock,
      getLastAccessedLesson,
      handleNextLesson,
      updateCourseProgress,

      // Video tracking
      getVideoBookmark: getBookmark,
      setVideoBookmark: setBookmark,
      getVideoAnalytics: getAnalytics,

      // Analytics
      getLearningPathRecommendations,
      getProgressHistory,
      exportProgressData,
    }),
    [
      courseProgress,
      courseProgressStats,
      detailedProgress,
      hierarchicalProgress,
      isDetailedProgressLoading,
      isHierarchicalProgressLoading,
      currentLessonProgress,
      currentLessonSlug,
      isLoading,
      error,
      updateLessonProgress,
      trackVideoProgress,
      setCurrentLesson,
      refreshCourseProgress,
      refreshDetailedProgress,
      refreshHierarchicalProgress,
      refreshAllProgress,
      clearError,
      isLessonUnlocked,
      getNextLessonToUnlock,
      getLastAccessedLesson,
      handleNextLesson,
      updateCourseProgress,
      getBookmark,
      setBookmark,
      getAnalytics,
      getLearningPathRecommendations,
      getProgressHistory,
      exportProgressData,
    ]
  );

  return (
    <UnifiedProgressContext.Provider value={contextValue}>
      {children}
    </UnifiedProgressContext.Provider>
  );
}

// Hook to use unified progress context
export function useUnifiedProgress(): UnifiedProgressContextType {
  const context = useContext(UnifiedProgressContext);
  if (context === undefined) {
    throw new Error(
      "useUnifiedProgress must be used within a UnifiedProgressProvider"
    );
  }
  return context;
}

// Helper hook for video progress tracking
export function useVideoProgressTracking(
  courseId: string,
  lessonSlug: string,
  moduleSlug?: string
) {
  const { trackVideoProgress, getVideoBookmark, setVideoBookmark } =
    useUnifiedProgress();

  const trackProgress = useCallback(
    async (
      playbackId: string,
      currentTime: number,
      duration: number,
      eventType: "start" | "progress" | "pause" | "complete" = "progress"
    ) => {
      const progressPercentage = (currentTime / duration) * 100;

      await trackVideoProgress({
        courseId,
        lessonSlug,
        moduleSlug,
        playbackId,
        currentTime,
        duration,
        progressPercentage,
        eventType,
      });
    },
    [trackVideoProgress, courseId, lessonSlug, moduleSlug]
  );

  const getBookmark = useCallback(
    async (playbackId: string) => {
      return await getVideoBookmark(playbackId);
    },
    [getVideoBookmark]
  );

  const setBookmark = useCallback(
    async (playbackId: string, currentTime: number, duration: number) => {
      await setVideoBookmark(playbackId, currentTime, duration);
    },
    [setVideoBookmark]
  );

  return {
    trackProgress,
    getBookmark,
    setBookmark,
  };
}

// Helper hook for lesson progress tracking
export function useLessonProgressTracking(
  courseId: string,
  lessonSlug: string,
  moduleSlug: string
) {
  const { updateLessonProgress } = useUnifiedProgress();

  const markAsStarted = useCallback(async () => {
    await updateLessonProgress({
      courseId,
      lessonSlug,
      moduleSlug,
      completionStatus: "in_progress",
      progressPercentage: 1,
      timeSpent: 1,
    });
  }, [updateLessonProgress, courseId, lessonSlug, moduleSlug]);

  const updateProgress = useCallback(
    async (progressPercentage: number, timeSpent: number) => {
      await updateLessonProgress({
        courseId,
        lessonSlug,
        moduleSlug,
        progressPercentage,
        timeSpent,
        completionStatus:
          progressPercentage >= 100 ? "completed" : "in_progress",
      });
    },
    [updateLessonProgress, courseId, lessonSlug, moduleSlug]
  );

  const markAsCompleted = useCallback(
    async (score?: number, passed?: boolean, timeSpent?: number) => {
      await updateLessonProgress({
        courseId,
        lessonSlug,
        moduleSlug,
        completionStatus: "completed",
        progressPercentage: 100,
        timeSpent: timeSpent || 1,
        score,
        passed,
      });
    },
    [updateLessonProgress, courseId, lessonSlug, moduleSlug]
  );

  return {
    markAsStarted,
    updateProgress,
    markAsCompleted,
  };
}

// Helper hook for assignment progress tracking
export function useAssignmentProgressTracking(
  courseId: string,
  lessonSlug: string,
  moduleSlug?: string
) {
  const { updateLessonProgress } = useUnifiedProgress();

  const markAssignmentStarted = useCallback(async () => {
    if (!moduleSlug) {
      console.warn("moduleSlug is required for assignment progress tracking");
      return;
    }
    await updateLessonProgress({
      completionStatus: "in_progress",
      progressPercentage: 1,
      timeSpent: 1,
      moduleSlug: moduleSlug,
    });
  }, [updateLessonProgress, moduleSlug]);

  const markAssignmentCompleted = useCallback(
    async (score?: number, passed?: boolean, timeSpent?: number) => {
      if (!moduleSlug) {
        console.warn("moduleSlug is required for assignment progress tracking");
        return;
      }
      await updateLessonProgress({
        completionStatus: "completed",
        progressPercentage: 100,
        timeSpent: timeSpent || 1,
        score,
        passed,
        moduleSlug: moduleSlug,
      });
    },
    [updateLessonProgress, moduleSlug]
  );

  return {
    markAssignmentStarted,
    markAssignmentCompleted,
  };
}
