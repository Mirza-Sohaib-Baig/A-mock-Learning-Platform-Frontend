"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Button } from "@/components/ui/button";
import { useCourseContentState } from "@/hooks/use-course-content-state";
import { usePreAssessmentStatus } from "@/hooks/use-pre-assessment-status";
import { usePostAssessmentStatus } from "@/hooks/use-post-assessment-status";
import { getAllContentItems } from "@/lib/course-content-utils";
import { findFileGlobalIndex, getResumeTarget, getResumeTargetInfo, validateResumeTarget } from "@/lib/course-resume-utils";
import { CourseDetailService } from "@/services/course-detail-service";
import { courseProgressAPI } from "@/services/course-progress-api";
import { useQuery } from "@tanstack/react-query";
import { CircleChevronLeft } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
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
import { PreAssessmentLockScreen } from "./pre-assessment-lock-screen";
import { PreAssessmentLockModal } from "./pre-assessment-lock-modal";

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
  const router = useRouter();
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

  const [hasInitialized, setHasInitialized] = useState(false);
  const [isSidebarReady, setIsSidebarReady] = useState(false);
  const [lockModalOpen, setLockModalOpen] = useState(false);

  // Check pre-assessment status
  const {
    data: preAssessmentStatus,
    isLoading: preAssessmentLoading,
    refetch: refetchPreAssessmentStatus,
  } = usePreAssessmentStatus(courseId as string);

  // Check post-assessment status
  const {
    data: postAssessmentStatus,
    isLoading: postAssessmentLoading,
    refetch: refetchPostAssessmentStatus,
  } = usePostAssessmentStatus(courseId as string);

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

  // Create getResumeTarget function using the new resume utilities
  const calculateResumeTarget = useCallback(() => {
    console.log("🔍 calculateResumeTarget called with:", {
      hasHierarchicalProgress: !!hierarchicalProgress,
      hasCourseData: !!courseData,
      hasManifest: !!courseData?.data?.manifest,
    });

    if (!courseData?.data?.manifest) {
      console.warn("No course manifest available for resume calculation");
      return null;
    }

    // Use the new resume utility to find the best resume point
    const resumeTarget = getResumeTarget(hierarchicalProgress, courseData.data.manifest);
    
    if (resumeTarget) {
      console.log("🎯 RESUME TARGET CALCULATED:", {
        moduleSlug: resumeTarget.moduleSlug,
        lessonSlug: resumeTarget.lessonSlug,
        filePath: resumeTarget.filePath,
        fileIndex: resumeTarget.fileIndex,
        reason: resumeTarget.reason,
      });

      // Validate the resume target
      const validation = validateResumeTarget(resumeTarget, courseData.data.manifest, hierarchicalProgress);
      if (!validation.isValid) {
        console.warn("⚠️ Resume target validation failed:", validation.reason);
        return null;
      }

      // Get detailed info about the resume target
      const targetInfo = getResumeTargetInfo(resumeTarget, courseData.data.manifest, hierarchicalProgress);
      if (targetInfo) {
        console.log("📋 Resume target info:", {
          moduleTitle: targetInfo.moduleTitle,
          lessonTitle: targetInfo.lessonTitle,
          fileTitle: targetInfo.fileTitle,
          fileType: targetInfo.fileType,
          isCompleted: targetInfo.isCompleted,
          progressPercentage: targetInfo.progressPercentage,
          lastAccessed: targetInfo.lastAccessed,
        });
      }

      return resumeTarget;
    }

    console.warn("No resume target found");
    return null;
  }, [hierarchicalProgress, courseData]);

  // Initialize content based on progress APIs
  useEffect(() => {
    console.log("🔍 WRAPPER - Initialize effect triggered:", {
      hasCourseData: !!courseData,
      hasManifest: !!courseData?.data?.manifest,
      hasHierarchicalProgress: !!hierarchicalProgress,
      hasInitialized: hasInitialized,
      timestamp: new Date().toISOString(),
    });

    // Don't require summary since it's disabled - we use hierarchical progress now
    // Wait for hierarchical progress data to be loaded before calculating resume target
    if (courseData && courseData.data.manifest && hierarchicalProgress && !hasInitialized) {
      const allItems = getAllContentItems(courseData.data.manifest);
      if (allItems.length === 0) {
        console.warn("No content items found in manifest");
        return;
      }

      // Get the resume target using the new resume utilities
      const resumeTarget = calculateResumeTarget();
      console.log("🎯 WRAPPER - RESUME TARGET RESULT:", {
        resumeTarget,
        allItemsCount: allItems.length,
        allItems: allItems.map((item: any, index: number) => ({
          index,
          id: item.id,
          title: item.title,
          lessonSlug: item.lesson?.slug,
          filePath: item.file?.path,
        })),
      });

      let targetIndex = 0;
      let targetItem = allItems[0];

      if (resumeTarget) {
        // Find the global index of the resume target file
        const globalIndex = findFileGlobalIndex(resumeTarget, courseData.data.manifest);
        
        if (globalIndex !== -1 && globalIndex < allItems.length) {
          targetIndex = globalIndex;
          targetItem = allItems[globalIndex];
          
          console.log("✅ Found resume target at global index:", {
            globalIndex,
            targetItem: targetItem.title,
            lessonSlug: targetItem.lesson?.slug,
            filePath: targetItem.file?.path,
            reason: resumeTarget.reason,
          });
        } else {
          console.warn("⚠️ Resume target file not found in allItems, using first item");
        }
      } else {
        console.log("No resume target found, using first available item");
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
      console.log("Content initialized with resume-based selection:", {
        targetIndex,
        targetItem: targetItem.title,
        lessonSlug: targetItem.lesson?.slug,
        filePath: targetItem.file?.path,
        resumeReason: resumeTarget?.reason || 'first_available',
      });

      // Mark sidebar as ready after initialization
      setIsSidebarReady(true);
    }
  }, [
    courseData,
    hierarchicalProgress,
    hasInitialized,
    progressLoading,
    calculateResumeTarget,
    setActiveFileIndex,
    setActiveFile,
  ]);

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

      console.log("🔧 Setting course content in Zustand store:", {
        hasCleanedManifest: !!cleanedManifest,
        cleanedManifestKeys: cleanedManifest ? Object.keys(cleanedManifest) : [],
        hasModules: !!cleanedManifest?.modules,
        modulesCount: cleanedManifest?.modules?.length || 0,
        modules: cleanedManifest?.modules?.map((m: any) => ({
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
      
      setCourseContent(cleanedManifest);
      setCourseId(courseData.data.courseId);
      
      console.log("✅ Course content set in Zustand store");
    }
  }, [isSuccess, courseData, setCourseContent, setCourseId, courseId]);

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
      allItems.map((item: any, index: number) => ({ index, id: item.id, title: item.title }))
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
              (item: any) =>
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

  // Show lock screen if pre-assessment exists and is not completed
  if (
    !preAssessmentLoading &&
    preAssessmentStatus?.hasPreAssessment &&
    !preAssessmentStatus.isCompleted
  ) {
    return (
      <PreAssessmentLockScreen
        examId={preAssessmentStatus.examId}
        courseId={courseId as string}
        onComplete={() => {
          // Refetch pre-assessment status and course data after completion
          refetchPreAssessmentStatus();
        }}
      />
    );
  }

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
              preAssessmentStatus={preAssessmentStatus}
              postAssessmentStatus={postAssessmentStatus}
              onLockedContentClick={() => setLockModalOpen(true)}
            />
          )}
        </>
      )}
      <main className="flex-1 flex flex-col min-h-0">
        <Header>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push("/courses")}
              className="text-gray-600 hover:text-gray-900"
            >
              <CircleChevronLeft className="h-4 w-4" />
            </Button>
            <HeaderTitle>Course Content</HeaderTitle>
          </div>
        </Header>
        <div className="flex-1 min-h-0">{children}</div>
      </main>
      
      {/* Pre-Assessment Lock Modal */}
      <PreAssessmentLockModal
        open={lockModalOpen}
        onOpenChange={setLockModalOpen}
        examId={preAssessmentStatus?.examId}
        courseId={courseId as string}
      />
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
