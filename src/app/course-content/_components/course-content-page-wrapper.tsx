"use client";

import { Header, HeaderTitle } from "@/components/header";
import { useCourseContentState } from "@/hooks/use-course-content-state";
import { getAllContentItems } from "@/lib/course-content-utils";
import { CourseDetailService } from "@/services/course-detail-service";
import { courseProgressAPI } from "@/services/course-progress-api";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  FocusModeProvider,
  useFocusMode,
} from "../_contexts/focus-mode-context";
import {
  UnifiedProgressProvider,
  useUnifiedProgress,
} from "../_contexts/unified-progress-context";
import { ContentItem, CourseContentSidebar } from "./course-content-sidebar";

// Inner component that can use unified progress context
function CourseContentPageContentInner({
  children,
  onProgressRefresh,
}: {
  children: React.ReactNode;
  onProgressRefresh?: (refreshFn: () => Promise<void>) => void;
}) {
  const { isFocusMode } = useFocusMode();
  const { courseId } = useParams();
  const {
    setCourseContent,
    setCourseId,
    setActiveFileIndex,
    setActiveFile,
    activeFileIndex,
  } = useCourseContentState();

  // Use unified progress context
  const unifiedProgressData = useUnifiedProgress();
  const {
    courseProgress: summary,
    detailedProgress: progress,
    hierarchicalProgress,
    isLoading: progressLoading,
    getLastAccessedLesson,
    isLessonUnlocked,
  } = unifiedProgressData;

  // Debug log to ensure we have the right data
  console.log("📦 Wrapper - Unified progress data:", {
    hasSummary: !!summary,
    hasProgress: !!progress,
    isLoading: progressLoading,
    unifiedLessonsCount: progress?.unifiedLessons?.length,
    unifiedLessons: progress?.unifiedLessons?.map((l) => ({
      slug: l.lessonSlug,
      status: l.completionStatus,
      progress: l.progressPercentage,
    })),
    timestamp: new Date().toISOString(),
  });

  // Log when progress changes
  useEffect(() => {
    if (progress) {
      console.log("✅ Wrapper - Progress data updated with valid data:", {
        hasProgress: true,
        lessonsCount: progress.unifiedLessons?.length,
        lessons: progress.unifiedLessons?.map((l) => ({
          slug: l.lessonSlug,
          status: l.completionStatus,
        })),
        timestamp: new Date().toISOString(),
      });
    } else {
      console.warn("⚠️ Wrapper - Progress became undefined!", {
        hasProgress: false,
        timestamp: new Date().toISOString(),
        stackTrace: new Error().stack,
      });
    }
  }, [progress]);

  // Create getInitialLesson function
  const getInitialLesson = useCallback(() => {
    console.log("🔍 getInitialLesson called with:", {
      hasSummary: !!summary,
      hasLessonProgress: !!summary?.lessonProgress,
      lessonProgressKeys: summary?.lessonProgress
        ? Object.keys(summary.lessonProgress)
        : [],
      hasProgress: !!progress,
      hasUnifiedLessons: !!progress?.unifiedLessons,
    });

    // 1) Prefer most recently completed lesson from summary API
    if (summary?.lessonProgress) {
      const completedLessons = Object.entries(summary.lessonProgress)
        .filter(
          ([_, lessonData]: [string, any]) =>
            lessonData.completionStatus === "completed"
        )
        .sort(([slugA, _]: [string, any], [slugB, __]: [string, any]) => {
          // Parse lesson slugs to extract module and lesson numbers for proper ordering
          const parseLessonSlug = (slug: string) => {
            const match = slug.match(/lesson-(\d+)-(\d+)/);
            if (match) {
              return { module: parseInt(match[1]), lesson: parseInt(match[2]) };
            }
            return { module: 0, lesson: 0 };
          };

          const lessonA = parseLessonSlug(slugA);
          const lessonB = parseLessonSlug(slugB);

          // First sort by module, then by lesson within module
          if (lessonA.module !== lessonB.module) {
            return lessonA.module - lessonB.module;
          }
          return lessonA.lesson - lessonB.lesson;
        });

      if (completedLessons.length > 0) {
        // Select the last lesson in sequence (highest module and lesson number) that is completed
        const lastCompletedInSequence =
          completedLessons[completedLessons.length - 1][0];
        console.log("🎯 INITIAL LESSON SELECTION:", {
          selectedLesson: lastCompletedInSequence,
          allCompletedLessons: completedLessons.map(([slug, data]) => ({
            slug,
            lastAccessed: data.lastAccessed,
            completionStatus: data.completionStatus,
          })),
          selectionCriteria:
            "last_completed_lesson_in_sequence_by_module_order",
        });
        return lastCompletedInSequence;
      }
    }

    // 2) Fallback: use last accessed from summary API
    const lastFromSummary = getLastAccessedLesson();
    if (lastFromSummary) {
      console.log(
        "Wrapper - Fallback to last accessed lesson (summary):",
        lastFromSummary
      );
      return lastFromSummary;
    }

    // 3) Fallback: choose last accessed from detailed progress unifiedLessons
    if (
      progress &&
      Array.isArray(progress.unifiedLessons) &&
      progress.unifiedLessons.length > 0
    ) {
      // Try to pick the most recently accessed lesson when lastAccessed exists
      const lessonsWithAccess = progress.unifiedLessons
        .filter((l: any) => !!l.lastAccessed)
        .sort(
          (a: any, b: any) =>
            new Date(b.lastAccessed).getTime() -
            new Date(a.lastAccessed).getTime()
        );
      if (lessonsWithAccess.length > 0) {
        console.log(
          "Wrapper - Using most recently accessed from detailed progress:",
          lessonsWithAccess[0].lessonSlug
        );
        return lessonsWithAccess[0].lessonSlug;
      }

      // Otherwise prefer last completed, else the first lesson
      const lastCompletedIdx = [...progress.unifiedLessons]
        .reverse()
        .findIndex((l: any) => l.completionStatus === "completed");
      if (lastCompletedIdx !== -1) {
        const actualIndex =
          progress.unifiedLessons.length - 1 - lastCompletedIdx;
        console.log(
          "Wrapper - Using last completed from detailed progress:",
          progress.unifiedLessons[actualIndex].lessonSlug
        );
        return progress.unifiedLessons[actualIndex].lessonSlug;
      }

      const firstLesson = progress.unifiedLessons[0].lessonSlug;
      console.log(
        "Wrapper - No access/completion data, starting with first lesson:",
        firstLesson
      );
      return firstLesson;
    }

    return null;
  }, [summary, getLastAccessedLesson, progress]);

  const [hasInitialized, setHasInitialized] = useState(false);
  const [isSidebarReady, setIsSidebarReady] = useState(false);

  // Note: Progress refresh is now handled by unified context

  const {
    data: courseData,
    isSuccess,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => CourseDetailService.getCourse(courseId as string),
    enabled: !!courseId, // Only run query if courseId exists
  });

  useEffect(() => {
    if (isSuccess && courseData?.data) {
      console.log("========================================");
      console.log(
        "📦 RAW COURSE MANIFEST:",
        JSON.stringify(courseData.data.manifest, null, 2)
      );
      console.log("========================================");

      const manifestStructure = {
        modulesCount: courseData.data.manifest?.modules?.length,
        modules: courseData.data.manifest?.modules?.map((mod: any) => ({
          slug: mod.slug,
          title: mod.title,
          lessonsCount: mod.lessons?.length,
          lessons: mod.lessons?.map((lesson: any) => ({
            slug: lesson.slug,
            title: lesson.title,
            filesCount: lesson.files?.length,
            files: lesson.files?.map((file: any) => ({
              id: file.id,
              path: file.path,
              title: file.title,
              type: file.type,
              hasScoId: !!file.scorm?.sco_id,
              scoId: file.scorm?.sco_id,
            })),
          })),
        })),
      };

      console.log("📦 MANIFEST STRUCTURE:", manifestStructure);

      // Check for duplicate file IDs within each lesson
      courseData.data.manifest?.modules?.forEach((mod: any) => {
        mod.lessons?.forEach((lesson: any) => {
          const fileIds = lesson.files?.map((f: any) => f.id) || [];
          const fileTitles = lesson.files?.map((f: any) => f.title) || [];
          const duplicateIds = fileIds.filter(
            (id: string, index: number) => fileIds.indexOf(id) !== index
          );

          if (duplicateIds.length > 0) {
            console.warn("⚠️ DUPLICATE FILE IDS DETECTED IN LESSON:", {
              lessonSlug: lesson.slug,
              lessonTitle: lesson.title,
              totalFiles: fileIds.length,
              fileIds,
              fileTitles,
              duplicateIds: [...new Set(duplicateIds)],
              allFiles: lesson.files,
            });
          }
        });
      });

      // WORKAROUND: Filter out duplicate SCORM asset entries that the backend incorrectly creates
      // The backend creates two entries for the same file: one as "sco" and one as "asset"
      // We only want the "sco" entry (the actual playable content)
      const cleanedManifest = {
        ...courseData.data.manifest,
        modules: courseData.data.manifest?.modules?.map((mod: any) => ({
          ...mod,
          lessons: mod.lessons?.map((lesson: any) => {
            const originalFileCount = lesson.files?.length || 0;

            // Filter out files that are marked as dependencies (scorm_type: "asset" and scorm.dependency: true)
            const cleanedFiles =
              lesson.files?.filter((file: any) => {
                const isScormAsset =
                  file.meta?.scorm_type === "asset" &&
                  file.scorm?.dependency === true;

                if (isScormAsset) {
                  console.warn("🧹 Filtering out SCORM asset dependency:", {
                    lessonSlug: lesson.slug,
                    fileName: file.title,
                    path: file.path,
                    reason:
                      "Backend incorrectly created separate entry for SCO dependency",
                  });
                  return false; // Remove this file
                }

                return true; // Keep this file
              }) || [];

            if (cleanedFiles.length !== originalFileCount) {
              console.log("✅ Cleaned lesson files:", {
                lessonSlug: lesson.slug,
                originalCount: originalFileCount,
                cleanedCount: cleanedFiles.length,
                removed: originalFileCount - cleanedFiles.length,
              });
            }

            return {
              ...lesson,
              files: cleanedFiles,
              total_files: cleanedFiles.length,
            };
          }),
        })),
      };

      setCourseContent(cleanedManifest);
      setCourseId(courseData.data.courseId);
    }
  }, [isSuccess, courseData, setCourseContent, setCourseId, courseId]);

  // Initialize content based on progress APIs
  useEffect(() => {
    console.log("🔍 WRAPPER - Initialize effect triggered:", {
      hasCourseData: !!courseData,
      hasManifest: !!courseData?.data?.manifest,
      hasSummary: !!summary,
      hasProgress: !!progress,
      hasInitialized: hasInitialized,
      timestamp: new Date().toISOString(),
    });

    // Don't require summary since it's disabled - we use hierarchical progress now
    if (courseData && courseData.data.manifest && !hasInitialized) {
      const allItems = getAllContentItems(courseData.data.manifest);
      if (allItems.length === 0) {
        console.warn("No content items found in manifest");
        return;
      }

      // Get the initial lesson based on progress
      const initialLessonSlug = getInitialLesson();
      console.log("🎯 WRAPPER - INITIAL LESSON RESULT:", {
        selectedLesson: initialLessonSlug,
        allItemsCount: allItems.length,
        allItems: allItems.map((item, index) => ({
          index,
          id: item.id,
          title: item.title,
          lessonSlug: item.lesson?.slug,
        })),
      });

      let targetIndex = 0;
      let targetItem = allItems[0];

      if (initialLessonSlug) {
        // Find all content items for this lesson
        const lessonItems = allItems.filter(
          (item) => item.lesson?.slug === initialLessonSlug
        );

        if (lessonItems.length > 0) {
          // Find the most recently completed file within this lesson
          // Priority: last completed file > last accessed file > first file
          let targetLessonItem = lessonItems[0]; // Default to first file

          // Check if any files in this lesson are completed (use hierarchical progress)
          const completedFiles = lessonItems.filter((item) => {
            // Check completion status from hierarchical progress data
            if (hierarchicalProgress?.modules && initialLessonSlug) {
              for (const module of hierarchicalProgress.modules) {
                const lessonProgress = module.lessons?.find(
                  (l: any) => l.lessonSlug === initialLessonSlug
                );
                if (lessonProgress) {
                  return lessonProgress.completionStatus === "completed";
                }
              }
            }
            return false;
          });

          if (completedFiles.length > 0) {
            // If lesson is completed, find the last file in the lesson (most recently completed)
            targetLessonItem = lessonItems[lessonItems.length - 1];
            console.log(
              "Lesson is completed, using last file:",
              targetLessonItem.title
            );
          } else {
            // If lesson is not completed, use the first file
            targetLessonItem = lessonItems[0];
            console.log(
              "Lesson not completed, using first file:",
              targetLessonItem.title
            );
          }

          // Find the global index of the target item
          const foundIndex = allItems.findIndex(
            (item) =>
              item.id === targetLessonItem.id &&
              item.lesson?.slug === initialLessonSlug
          );

          if (foundIndex !== -1) {
            targetIndex = foundIndex;
            targetItem = allItems[foundIndex];
            console.log(
              "Found target lesson item at index:",
              foundIndex,
              "Title:",
              targetItem.title
            );
          } else {
            console.log(
              "Target lesson item not found, using first available item"
            );
          }
        } else {
          console.log("No items found for lesson, using first available item");
        }
      } else {
        console.log("No initial lesson found, using first available item");
      }

      // Set the active file and index - DISABLED to let main page handle lesson selection
      // setActiveFileIndex(targetIndex);
      // setActiveFile({
      //   id: targetItem.id,
      //   title: targetItem.title,
      //   type: targetItem.type as "reading" | "video" | "assignment" | "exam",
      //   duration: targetItem.duration,
      //   completed: false,
      //   locked: false,
      //   active: true,
      //   file: targetItem.file,
      //   lesson: targetItem.lesson,
      // });

      setHasInitialized(true);
      console.log("Content initialized with progress-based selection:", {
        targetIndex,
        targetItem: targetItem.title,
        lessonSlug: targetItem.lesson?.slug,
      });

      // Mark sidebar as ready after initialization
      setIsSidebarReady(true);
    }
  }, [
    courseData,
    summary,
    progress,
    hierarchicalProgress,
    hasInitialized,
    progressLoading,
    getInitialLesson,
    setActiveFileIndex,
    setActiveFile,
  ]);

  const courseContent = useMemo(() => {
    if (!courseData || !courseData.data || !courseData.data.manifest) return [];

    // Add safety check for unified progress context
    console.log(
      "Wrapper - courseContent useMemo - Summary:",
      !!summary,
      "Progress:",
      !!progress
    );

    // Force rebuild by adding timestamp
    console.log("Wrapper rebuild timestamp:", new Date().toISOString());

    // Use the utility function to get all content items
    const allItems = getAllContentItems(courseData.data.manifest);

    // Find which lesson contains the currently active content based on activeFileIndex
    let activeLessonId: string | null = null;
    let activeModuleId: string | null = null;

    if (activeFileIndex !== undefined && allItems.length > 0) {
      if (activeFileIndex >= 0 && activeFileIndex < allItems.length) {
        const activeItem = allItems[activeFileIndex];
        if (activeItem.lesson) {
          activeLessonId = activeItem.lesson.slug;
          // Find the module that contains this lesson
          const courseModule = (courseData.data.manifest.modules || []).find(
            (m) => m.lessons && m.lessons.some((l) => l.slug === activeLessonId)
          );
          if (courseModule) {
            activeModuleId = courseModule.slug;
          }
        }
      }
    }

    console.log("Active lesson ID:", activeLessonId);
    console.log("Active module ID:", activeModuleId);
    console.log("Current activeFileIndex:", activeFileIndex);
    console.log(
      "All items:",
      allItems.map((item, index) => ({ index, id: item.id, title: item.title }))
    );

    return (courseData.data.manifest.modules || []).map(
      (module, moduleIndex) => ({
        id: module.slug,
        title: module.title,
        lessons: (module.lessons || []).map((lesson, lessonIndex) => ({
          id: lesson.slug,
          title: lesson.title,
          items: (lesson.files || []).map((file, itemIndex) => {
            // Find the global index of this file in allItems
            const globalIndex = allItems.findIndex(
              (item) =>
                item.id === file.path && item.lesson?.slug === lesson.slug
            );

            const isActive = globalIndex === activeFileIndex;

            // Check completion status from hierarchical progress data
            let isCompleted = false;
            console.log(
              "Wrapper - Checking completion for lesson:",
              lesson.slug,
              "HierarchicalProgress:",
              !!hierarchicalProgress
            );
            if (hierarchicalProgress?.modules && lesson.slug) {
              for (const progressModule of hierarchicalProgress.modules) {
                const lessonProgress = progressModule.lessons?.find(
                  (l: any) => l.lessonSlug === lesson.slug
                );
                if (lessonProgress) {
                  // Check for individual file completion in files array
                  if (
                    lessonProgress.files &&
                    Array.isArray(lessonProgress.files)
                  ) {
                    // Find the specific file in the files array
                    const fileProgress = lessonProgress.files.find(
                      (f: any) =>
                        f.filePath === file.path || f.fileTitle === file.title
                    );

                    if (fileProgress) {
                      isCompleted = fileProgress.completed === true;

                      console.log(
                        "✅ Wrapper - Individual file completion from files array:",
                        {
                          filePath: file.path,
                          fileTitle: file.title,
                          lessonSlug: lesson.slug,
                          fileProgress,
                          finalCompleted: isCompleted,
                        }
                      );
                    } else {
                      // File not found in progress data, not completed
                      isCompleted = false;

                      console.log(
                        "⚠️ Wrapper - File not found in progress data:",
                        {
                          filePath: file.path,
                          fileTitle: file.title,
                          lessonSlug: lesson.slug,
                          availableFiles: lessonProgress.files.map(
                            (f: any) => ({
                              filePath: f.filePath,
                              fileTitle: f.fileTitle,
                              completed: f.completed,
                            })
                          ),
                          note: "File not found in backend progress data",
                        }
                      );
                    }
                  } else {
                    // Fallback: No files array data available
                    isCompleted = false;

                    console.log("⚠️ Wrapper - No files array data available:", {
                      lessonSlug: lesson.slug,
                      backendStatus: lessonProgress.completionStatus,
                      hasFilesArray: !!lessonProgress.files,
                      note: "Lesson completed but no individual file progress data available",
                    });
                  }
                  break;
                }
              }
            }

            // Check if lesson is locked based on progress and manifest
            // Pass the manifest to isLessonUnlocked so it can determine lesson order when no progress exists
            const isLocked = progress
              ? !courseProgressAPI.isLessonUnlocked(
                  progress,
                  lesson.slug,
                  courseData.data.manifest
                )
              : false;

            console.log(
              `File ${file.title} (${file.path}) - Global index: ${globalIndex}, activeFileIndex: ${activeFileIndex}, isActive: ${isActive}, completed: ${isCompleted}, locked: ${isLocked}`
            );

            return {
              id: file.path,
              title: file.title,
              type: file.type,
              duration: file.meta?.duration_sec?.toString(),
              completed: isCompleted,
              locked: isLocked,
              active: isActive,
              file: file, // Pass the file reference
              lesson: lesson, // Pass the lesson reference
            };
          }),
          expanded: lesson.slug === activeLessonId || lessonIndex === 0, // Expand active lesson or first lesson
        })),
        expanded: module.slug === activeModuleId || moduleIndex === 0, // Expand active module or first module
      })
    );
  }, [courseData, activeFileIndex, summary, progress, hierarchicalProgress]);

  const onContentSelect = (content: ContentItem, index: number) => {
    console.log("onContentSelect called with:", { content, index });
    console.log("Content structure:", JSON.stringify(content, null, 2));

    // Check if the content is locked
    if (content.locked && !content.completed) {
      console.log("Cannot select locked content:", content.title);
      return;
    }

    setActiveFileIndex(index);
    setActiveFile(content);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {!isFocusMode && (
        <>
          {!isSidebarReady ? (
            <div className="w-[280px] h-full bg-[#F4F6F8] rounded-r-[20px] flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#155BE9]"></div>
              <p className="mt-4 text-sm text-[#666666]">
                Loading course content...
              </p>
            </div>
          ) : (
            <CourseContentSidebar
              courseContent={courseData?.data?.manifest || null}
              onContentSelect={onContentSelect}
              activeFileIndex={
                activeFileIndex !== undefined ? activeFileIndex : -1
              }
              detailedProgress={progress}
              isLessonUnlocked={(lessonSlug: string) =>
                isLessonUnlocked(lessonSlug, courseData?.data?.manifest)
              }
            />
          )}
        </>
      )}
      <main className="flex-1 flex flex-col min-h-0">
        <Header>
          <HeaderTitle>Course Content</HeaderTitle>
        </Header>
        <div className="flex-1 min-h-0">{children}</div>
      </main>
    </div>
  );
}

export function CourseContentPageWrapper({
  children,
  onProgressRefresh,
}: {
  children: React.ReactNode;
  onProgressRefresh?: (refreshFn: () => Promise<void>) => void;
}) {
  const { courseId } = useParams();

  return (
    <FocusModeProvider>
      <UnifiedProgressProvider courseId={courseId as string}>
        <CourseContentPageContentInner onProgressRefresh={onProgressRefresh}>
          {children}
        </CourseContentPageContentInner>
      </UnifiedProgressProvider>
    </FocusModeProvider>
  );
}
