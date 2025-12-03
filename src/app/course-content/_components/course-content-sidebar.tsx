"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { getAllContentItems } from "@/lib/course-content-utils";
import { cn } from "@/lib/utils";
import { CourseFileType } from "@/types/course-file-type";
import {
  BookOpen,
  ChevronRight,
  Lock,
  LogOut,
  PenTool,
  Play,
  PlayCircle
} from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useUnifiedProgress } from "../_contexts/unified-progress-context";
import { httpClient } from "@/config/http-client";
import { unifiedProgressAPI } from "@/services/unified-progress-api";
import { toast } from "sonner";

export interface ContentItem {
  id: string;
  type: CourseFileType;
  title: string;
  duration?: string;
  completed: boolean;
  locked: boolean;
  active: boolean;
  file?: any; // Reference to the specific file
  lesson?: any; // Reference to the lesson containing this file
}

export interface ContentLesson {
  id: string;
  title: string;
  items: ContentItem[];
  expanded: boolean;
  locked: boolean;
}

export interface ContentModule {
  id: string;
  title: string;
  lessons: ContentLesson[];
  expanded: boolean;
  completed: boolean;
  locked: boolean;
}

interface CourseContentSidebarProps {
  courseContent: any; // Raw manifest from API
  onContentSelect: (content: ContentItem, index: number) => void;
  activeFileIndex: number;
  // Add progress data as props to ensure consistency
  detailedProgress?: any;
  isLessonUnlocked?: (lessonSlug: string) => boolean;
  // Pre-assessment props
  preAssessmentStatus?: {
    hasPreAssessment: boolean;
    isCompleted: boolean;
    examId?: string;
  };
  postAssessmentStatus?: {
    hasPostAssessment: boolean;
    isCompleted: boolean;
    examId?: string;
  };
  onLockedContentClick?: () => void;
}

export function CourseContentSidebar({
  courseContent,
  onContentSelect,
  activeFileIndex,
  detailedProgress: propDetailedProgress,
  isLessonUnlocked: propIsLessonUnlocked,
  preAssessmentStatus,
  postAssessmentStatus,
  onLockedContentClick,
}: CourseContentSidebarProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const unifiedProgress = useUnifiedProgress();
  const params = useParams();
  const courseId = params.courseId as string;

  // Use progress data from props if available, otherwise use unified context
  const detailedProgress =
    propDetailedProgress || unifiedProgress?.detailedProgress;
  const hierarchicalProgressRaw = unifiedProgress?.hierarchicalProgress;
  // Handle nested data structure: hierarchicalProgress.data.modules or hierarchicalProgress.modules
  // The API returns { data: { modules: [...] } } but we need to access modules directly
  const hierarchicalProgress = hierarchicalProgressRaw?.data || hierarchicalProgressRaw;
  // Extract modules array for easier access
  const hierarchicalModules = hierarchicalProgress?.modules || [];
  const progress = unifiedProgress?.progress; // Unified progress for fallback locking
  const isLessonUnlocked =
    propIsLessonUnlocked || unifiedProgress?.isLessonUnlocked || (() => true);

  // Only honor pre-assessment-based locking from the backend manifest
  // when a pre-assessment exists AND it has not been completed yet.
  // Once the learner finishes the pre-assessment, any manifest-level
  // `isLocked` flags should no longer block navigation from the sidebar.
  const shouldApplyPreAssessmentLocks =
    preAssessmentStatus?.hasPreAssessment &&
    !preAssessmentStatus.isCompleted;

  // Check if all course lessons are completed (for post-assessment access)
  const isCourseCompleted = useMemo(() => {
    if (!courseContent?.modules || hierarchicalModules.length === 0) {
      return false;
    }
    
    // Check if all modules have all their lessons completed
    const allModulesCompleted = hierarchicalModules.every((moduleProgress: any) => {
      return moduleProgress.completedLessons === moduleProgress.totalLessons &&
             moduleProgress.totalLessons > 0; // Must have at least one lesson
    });
    
    // Also verify against course content structure
    const allLessonsInManifestCompleted = courseContent.modules.every((module: any) => {
      const moduleProgress = hierarchicalModules.find(
        (m: any) => m.moduleSlug === module.slug
      );
      if (!moduleProgress) return false;
      
      // Check if all lessons in this module are completed
      const totalLessonsInModule = module.lessons?.length || 0;
      return moduleProgress.completedLessons === totalLessonsInModule &&
             totalLessonsInModule > 0;
    });
    
    return allModulesCompleted && allLessonsInManifestCompleted;
  }, [courseContent, hierarchicalModules]);

  // Removed verbose progress check logging

  // Removed verbose logging

  // Convert raw manifest to processed modules for display
  const processedModules = useMemo(() => {
    if (!courseContent || !courseContent.modules) return [];

    // Get all content items to find the active one
    const allItems = getAllContentItems(courseContent);
    const activeItem = allItems[activeFileIndex];

    // Removed verbose logging

    return courseContent.modules.map((module: any, moduleIndex: number) => {
      // Check if this module contains the active lesson
      const hasActiveLesson =
        activeItem &&
        module.lessons.some(
          (lesson: any) => lesson.slug === activeItem.lesson?.slug
        );

      // Check if all lessons in this module are completed
      // Priority: hierarchicalProgress > detailedProgress.unifiedLessons > summary API
      let moduleCompleted = false;

      // STRICT: Check if all previous modules are completed first
      let allPreviousModulesCompleted = true;
      if (moduleIndex > 0 && hierarchicalModules.length > 0) {
        // Check all previous modules
        for (let i = 0; i < moduleIndex; i++) {
          const prevModuleInManifest = courseContent.modules[i];
          const prevModuleProgress = hierarchicalModules.find(
            (m: any) => m.moduleSlug === prevModuleInManifest.slug
          );

          if (prevModuleProgress) {
            const isPrevModuleCompleted =
              prevModuleProgress.completedLessons ===
              prevModuleProgress.totalLessons;
            if (!isPrevModuleCompleted) {
              allPreviousModulesCompleted = false;
              console.log("🔒 Sidebar - Previous module not completed:", {
                previousModuleSlug: prevModuleInManifest.slug,
                completedLessons: prevModuleProgress.completedLessons,
                totalLessons: prevModuleProgress.totalLessons,
              });
              break;
            }
          }
        }
      }

      if (hierarchicalModules.length > 0) {
        // BEST: Use hierarchical progress API (has explicit module completion status)
        const moduleProgress = hierarchicalModules.find(
          (m: any) => m.moduleSlug === module.slug
        );
        if (moduleProgress) {
          // STRICT: Module is only completed if:
          // 1. ALL lessons in this module are completed
          // 2. ALL previous modules are completed (sequential learning)
          const allLessonsCompleted =
            moduleProgress.completedLessons === moduleProgress.totalLessons;
          moduleCompleted =
            moduleProgress.completionStatus === "completed" &&
            allLessonsCompleted &&
            allPreviousModulesCompleted;

          // Only log module completion for debugging when needed
          if (moduleIndex === 0 || moduleCompleted) {
            console.log("✅ Sidebar - Module completion from hierarchical API:", {
              moduleSlug: module.slug,
              moduleIndex,
              backendStatus: moduleProgress.completionStatus,
              totalLessons: moduleProgress.totalLessons,
              completedLessons: moduleProgress.completedLessons,
              finalModuleCompleted: moduleCompleted,
            });
          }
        }
      }
      // DO NOT USE detailedProgress or summary API - they return incorrect data
      // Only hierarchical progress API is reliable

      // STRICT: Module-level locking for hierarchical learning
      // Enforce sequential learning: must complete ALL lessons in previous module
      let moduleLocked = false;
      if (moduleIndex > 0) {
        const previousModule = courseContent.modules[moduleIndex - 1];
        let previousModuleAllLessonsCompleted = true;

        // Check if ALL lessons in previous module are completed using hierarchical progress API first
        let completedCount = 0;
        let totalLessonsInPreviousModule = 0;

        if (hierarchicalModules && hierarchicalModules.length > 0) {
          const previousModuleProgress = hierarchicalModules.find(
            (m: any) => m.moduleSlug === previousModule.slug
          );
          if (previousModuleProgress) {
            completedCount = previousModuleProgress.completedLessons;
            totalLessonsInPreviousModule = previousModuleProgress.totalLessons;
            previousModuleAllLessonsCompleted =
              completedCount === totalLessonsInPreviousModule;
          } else {
            // Module not found in hierarchical progress - try fallback to unified progress
            const previousModuleLessons = previousModule.lessons || [];
            if (progress?.unifiedLessons && previousModuleLessons.length > 0) {
              // Use unified progress as fallback (same logic as main page)
              const allPreviousLessonsCompleted = previousModuleLessons.every((lesson: any) => {
                const lessonProgress = progress.unifiedLessons.find(
                  (l: any) => {
                    const manifestSlug = lesson.slug?.toLowerCase();
                    const progressSlug = l.lessonSlug?.toLowerCase();
                    if (manifestSlug === progressSlug) return true;
                    if (manifestSlug && progressSlug) {
                      return progressSlug.includes(manifestSlug) || manifestSlug.includes(progressSlug);
                    }
                    return false;
                  }
                );
                return lessonProgress?.completionStatus === 'completed';
              });
              previousModuleAllLessonsCompleted = allPreviousLessonsCompleted && previousModuleLessons.length > 0;
            } else {
              // No progress data at all - lock by default
              previousModuleAllLessonsCompleted = false;
            }
          }
        } else {
          // No hierarchical progress modules - use unified progress as fallback
          const previousModuleLessons = previousModule.lessons || [];
          if (progress?.unifiedLessons && previousModuleLessons.length > 0) {
            // Use unified progress as fallback (same logic as main page)
            const allPreviousLessonsCompleted = previousModuleLessons.every((lesson: any) => {
              const lessonProgress = progress.unifiedLessons.find(
                (l: any) => {
                  const manifestSlug = lesson.slug?.toLowerCase();
                  const progressSlug = l.lessonSlug?.toLowerCase();
                  if (manifestSlug === progressSlug) return true;
                  if (manifestSlug && progressSlug) {
                    return progressSlug.includes(manifestSlug) || manifestSlug.includes(progressSlug);
                  }
                  return false;
                }
              );
              return lessonProgress?.completionStatus === 'completed';
            });
            previousModuleAllLessonsCompleted = allPreviousLessonsCompleted && previousModuleLessons.length > 0;
          } else {
            // No progress data at all - lock by default
            previousModuleAllLessonsCompleted = false;
          }
        }

        moduleLocked = !previousModuleAllLessonsCompleted;

        // Only log module locking for debugging when needed
        if (moduleLocked) {
          console.log(
            "🔒 Sidebar - Module locking check:",
            {
              moduleSlug: module.slug,
              moduleIndex,
              previousModuleSlug: previousModule.slug,
              previousModuleTotalLessons: totalLessonsInPreviousModule || previousModule.lessons?.length || 0,
              previousModuleCompletedLessons: completedCount,
              moduleLocked,
              usingFallback: hierarchicalModules.length === 0,
            }
          );
        }
      }

      // Removed verbose logging

      return {
        id: module.slug,
        title: module.title,
        completed: moduleCompleted, // Add completion status to module
        locked: moduleLocked, // Add locking status to module
        lessons: module.lessons.map((lesson: any, lessonIndex: number) => {
          // Check if this lesson contains the active file
          const hasActiveFile =
            activeItem && lesson.slug === activeItem.lesson?.slug;

          // STRICT: Check if this lesson is locked for sequential learning
          let isLocked = false;

          // First check if the module itself is locked
          if (moduleLocked) {
            isLocked = true;
          } else if (lessonIndex === 0 && moduleIndex === 0) {
            // First lesson of first module is always unlocked
            isLocked = false;
          } else if (lessonIndex === 0) {
            // First lesson of any other module (module is not locked, so it's unlocked)
            isLocked = false;
          } else {
            // For other lessons: check if previous lesson in THIS module is completed
            // Only use hierarchical progress API
            const previousLesson = module.lessons[lessonIndex - 1];
            let previousLessonCompleted = false;

            // Check hierarchical progress API for previous lesson completion
            if (hierarchicalModules.length > 0) {
              const moduleProgress = hierarchicalModules.find(
                (m: any) => m.moduleSlug === module.slug
              );
              if (moduleProgress && moduleProgress.lessons) {
                const previousLessonProgress = moduleProgress.lessons.find(
                  (l: any) => l.lessonSlug === previousLesson.slug
                );
                previousLessonCompleted =
                  previousLessonProgress?.completionStatus === "completed";

                // Only log lesson checks when debugging is needed
                if (isLocked) {
                  console.log(
                    "Sidebar - STRICT: Checking previous lesson in hierarchical API:",
                    {
                      previousLessonSlug: previousLesson.slug,
                      foundInProgress: !!previousLessonProgress,
                      status:
                        previousLessonProgress?.completionStatus || "not found",
                      isCompleted: previousLessonCompleted,
                    }
                  );
                }
              }
            }

            // If previous lesson is not completed in hierarchical API, lock this lesson
            isLocked = !previousLessonCompleted;
          }

          return {
            id: lesson.slug,
            title: lesson.title,
            locked: isLocked, // Add locking status to lesson
            items: lesson.files.map((file: any) => {
              const globalIndex = allItems.findIndex(
                (item) =>
                  item.id ===
                    (file.path || `lesson-${lesson.slug}-${file.type}`) &&
                  item.lesson?.slug === lesson.slug
              );

              // Check completion status from progress API
              // Priority: hierarchicalProgress > detailedProgress.unifiedLessons > summary API
              let isCompleted = false;

              if (hierarchicalModules.length > 0) {
                // BEST: Use hierarchical progress API
                const moduleProgress = hierarchicalModules.find(
                  (m: any) => m.moduleSlug === module.slug
                );
                if (moduleProgress) {
                  const lessonProgress = moduleProgress.lessons.find(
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
                        isCompleted =
                          fileProgress.completed === true && !moduleLocked;
                      } else {
                        // File not found in progress data, not completed
                        isCompleted = false;
                      }
                    } else {
                      // Fallback: No files array data available
                      isCompleted = false;
                    }
                  }
                }
              }
              // DO NOT USE detailedProgress or summary API - they return incorrect data
              // Only hierarchical progress API is reliable

              return {
                id: file.path || `lesson-${lesson.slug}-${file.type}`,
                title: file.title,
                type: file.type,
                duration: file.meta?.duration_sec?.toString(),
                completed: isCompleted,
                locked: isLocked, // Inherit lesson's locked status
                active: globalIndex === activeFileIndex,
                file: file,
                lesson: lesson,
              };
            }),
            expanded: hasActiveFile || (!activeItem && lessonIndex === 0), // Expand only active; fall back to first if none active
          };
        }),
        expanded: hasActiveLesson || (!activeItem && moduleIndex === 0), // Expand only active; fall back to first if none active
      };
    });
  }, [
    courseContent,
    activeFileIndex,
    // DO NOT include unifiedProgress?.courseProgress (summary API) - it returns incorrect data
    hierarchicalProgress,
    // Use a more stable dependency for hierarchical progress changes
    // Only re-compute when the actual progress data changes, not on every render
    hierarchicalModules.length,
    hierarchicalProgress?.overallCompletionStatus,
    hierarchicalProgress?.completedLessons,
    // Remove isLessonUnlocked dependency as it's causing unnecessary re-renders
    // The function itself doesn't change, but its dependencies do
  ]);

  // Use processedModules directly instead of separate state
  const [expandedState, setExpandedState] = useState<{
    [key: string]: boolean;
  }>({});
  const [hasInitialized, setHasInitialized] = useState(false);

  // Initialize expanded state based on processedModules (only once on first load)
  useEffect(() => {
    if (!hasInitialized && processedModules.length > 0) {
      const newExpandedState: { [key: string]: boolean } = {};
      processedModules.forEach((module: any) => {
        newExpandedState[`module-${module.id}`] = module.expanded;
        module.lessons.forEach((lesson: any) => {
          newExpandedState[`lesson-${module.id}-${lesson.id}`] = lesson.expanded;
        });
      });
      setExpandedState(newExpandedState);
      setHasInitialized(true);
    }
  }, [processedModules, hasInitialized]);

  // Update expanded state when active file changes to auto-expand the containing lesson/module
  useEffect(() => {
    if (!hasInitialized || activeFileIndex === -1) return;

    // Removed verbose logging

    // Find which module and lesson contain the active file
    processedModules.forEach((module: any) => {
      const hasActiveLesson = module.lessons.some((lesson: any) =>
        lesson.items.some((item: any) => item.active)
      );

      if (hasActiveLesson) {
        // Removed verbose logging
        
        // Expand this module
        setExpandedState((prev) => ({
          ...prev,
          [`module-${module.id}`]: true,
        }));

        // Find and expand the specific lesson with the active item
        module.lessons.forEach((lesson: any) => {
          const hasActiveItem = lesson.items.some((item: any) => item.active);
          if (hasActiveItem) {
            const lessonKey = `lesson-${module.id}-${lesson.id}`;
            // Removed verbose logging
            
            setExpandedState((prev) => ({
              ...prev,
              [lessonKey]: true,
            }));
          }
        });
      }
    });
  }, [activeFileIndex, processedModules, hasInitialized]);

  // Apply expanded state to modules
  const modules = processedModules.map((module: any) => ({
    ...module,
    expanded: expandedState[`module-${module.id}`] ?? module.expanded,
    lessons: module.lessons.map((lesson: any) => ({
      ...lesson,
      expanded:
        expandedState[`lesson-${module.id}-${lesson.id}`] ?? lesson.expanded,
    })),
  }));

  // Debug: Log progress-related changes
  useEffect(() => {
    // Removed verbose logging
  }, [modules.length, hierarchicalProgress?.modules?.length]);

  const toggleModule = (moduleId: string) => {
    setExpandedState((prev) => ({
      ...prev,
      [`module-${moduleId}`]: !prev[`module-${moduleId}`],
    }));
  };

  const toggleLesson = (moduleId: string, lessonId: string) => {
    const key = `lesson-${moduleId}-${lessonId}`;
    console.log("🔄 Toggling lesson:", {
      moduleId,
      lessonId,
      key,
      currentState: expandedState[key],
      newState: !expandedState[key],
    });
    setExpandedState((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const getContentIcon = (type: string, completed: boolean) => {
    const iconClass = "h-[14px] w-[14px]";
    const completedClass = completed ? "text-[#1CD00C]" : "text-[#666666]";

    switch (type) {
      case "reading":
        return <BookOpen className={cn(iconClass, completedClass)} />;
      case "video":
        return <PlayCircle className={cn(iconClass, completedClass)} />;
      case "assignment":
      case "exam":
        return <PenTool className={cn(iconClass, completedClass)} />;
      case "scorm":
        return (
          <Play
            className={cn(
              iconClass,
              completed ? "text-[#1CD00C]" : "text-green-600"
            )}
          />
        );
      default:
        return <BookOpen className={cn(iconClass, completedClass)} />;
    }
  };

  return (
    <aside className="w-[280px] h-full bg-[#F4F6F8] rounded-r-[20px] flex flex-col min-h-0">
      {/* Logo */}
      <div className="px-6 py-5 flex-shrink-0">
        <Image
          src="https://api.builder.io/api/v1/image/assets/TEMP/ca16e5a9f5b6aa4319fec237290d7c0cca34ebe3?width=268"
          alt="Stellar"
          width={134}
          height={27}
        />
      </div>

      {/* Course Content Label */}
      <div className="px-3 mb-2 flex-shrink-0">
        <span className="text-sm font-normal text-black">Course Content</span>
      </div>

      {/* Content Navigation */}
      <div className="flex-1 px-3 space-y-1 overflow-y-auto min-h-0">
        {/* Pre-Assessment Item - Show first if exists */}
        {preAssessmentStatus?.hasPreAssessment && (
          <div className="mb-2">
            <button
              onClick={() => {
                // Prevent navigation if pre-assessment is already completed
                if (preAssessmentStatus.isCompleted) {
                  return;
                }
                if (preAssessmentStatus.examId) {
                  router.push(`/exam/${preAssessmentStatus.examId}`);
                }
              }}
              disabled={preAssessmentStatus.isCompleted}
              className={cn(
                "w-full h-7 rounded-[5px] flex items-center justify-between px-3 text-xs font-medium",
                preAssessmentStatus.isCompleted
                  ? "bg-[#232731] text-white cursor-not-allowed opacity-60"
                  : "bg-[#155BE9] text-white hover:bg-[#1247B8] transition-colors"
              )}
            >
              <div className="flex items-center gap-2 flex-1 truncate">
                {preAssessmentStatus.isCompleted ? (
                  <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" fill="#1CD00C" />
                    <path d="M8 12.5l2.5 2.5 5.5-5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <PenTool className="h-4 w-4 flex-shrink-0" />
                )}
                <span className="truncate text-left">Pre-Assessment</span>
              </div>
            </button>
          </div>
        )}
        
        {modules.map((module: any, moduleIndex: number) => {
          // Check if module is locked from API (pre-assessment requirement)
          // but only apply this when the pre-assessment is not yet completed.
          const isModuleLockedFromAPI =
            shouldApplyPreAssessmentLocks && (module.isLocked || false);
          
          return (
            <div key={module.id}>
            {/* Module Header */}
            <button
              onClick={() => {
                if (isModuleLockedFromAPI && onLockedContentClick) {
                  onLockedContentClick();
                  return;
                }
                if (!module.locked) {
                  toggleModule(module.id);
                }
              }}
              disabled={module.locked || isModuleLockedFromAPI}
              className={cn(
                "w-full h-7 rounded-[5px] flex items-center justify-between px-3 text-xs font-medium relative",
                module.locked || isModuleLockedFromAPI
                  ? "bg-[#F0F0F0] text-[#999999] cursor-not-allowed opacity-60"
                  : "bg-[#F4F6F8] text-[#7D7D7D] hover:bg-[#E8EAEC] transition-colors"
              )}
            >
              <div className="flex items-center gap-2 flex-1 truncate">
                {/* Module completion checkmark */}
                {module.completed && (
                  <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" fill="#1CD00C" />
                    <path d="M8 12.5l2.5 2.5 5.5-5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
                <span className="truncate text-left">{module.title}</span>
              </div>
              <div className="flex items-center gap-2">
                {module.locked || isModuleLockedFromAPI ? (
                  <Lock className="h-4 w-4 flex-shrink-0" />
                ) : (
                  <ChevronRight
                    className={cn(
                      "h-5 w-5 transition-transform flex-shrink-0",
                      module.expanded ? "-rotate-90" : ""
                    )}
                  />
                )}
              </div>
            </button>

            {/* Module Content */}
            {module.expanded && !isModuleLockedFromAPI && (
              <div className="ml-3 space-y-1 mt-1">
                {module.lessons.map((lesson: any, lessonIndex: number) => {
                  // Check if lesson is locked from API (pre-assessment requirement)
                  // but only apply this when the pre-assessment is not yet completed.
                  const isLessonLockedFromAPI =
                    shouldApplyPreAssessmentLocks && (lesson.isLocked || false);
                  
                  return (
                  <div key={lesson.id}>
                    {/* Lesson Header */}
                    <button
                      onClick={() => {
                        if (isLessonLockedFromAPI && onLockedContentClick) {
                          onLockedContentClick();
                          return;
                        }
                        // Allow clicking on completed lessons even if locked
                        const hasCompletedItems = lesson.items.some(
                          (item: any) => item.completed
                        );
                        if (!lesson.locked || hasCompletedItems) {
                          toggleLesson(module.id, lesson.id);
                        }
                      }}
                      disabled={
                        (lesson.locked || isLessonLockedFromAPI) &&
                        !lesson.items.some((item: any) => item.completed)
                      }
                      className={cn(
                        "w-full h-7 rounded-[5px] flex items-center justify-between px-4 text-xs font-medium",
                        (lesson.locked || isLessonLockedFromAPI) &&
                          !lesson.items.some((item: any) => item.completed)
                          ? "bg-[#F0F0F0] text-[#999999] cursor-not-allowed opacity-60"
                          : lesson.expanded
                          ? "bg-[#232731] text-white"
                          : "bg-[#F4F6F8] text-[#7D7D7D] hover:bg-[#E8EAEC] transition-colors"
                      )}
                    >
                      <div className="flex items-center gap-2 flex-1 truncate">
                        {/* Lesson completion checkmark - on the left */}
                        {(() => {
                          const allItemsCompleted = lesson.items.every(
                            (item: any) => item.completed
                          );
                          const hasItems = lesson.items.length > 0;
                          const showCheckmark = allItemsCompleted && hasItems;

                          return showCheckmark ? (
                            <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                              <circle cx="12" cy="12" r="10" fill="#1CD00C" />
                              <path d="M8 12.5l2.5 2.5 5.5-5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                            </svg>
                          ) : null;
                        })()}
                        {(lesson.locked || isLessonLockedFromAPI) &&
                        !lesson.items.some((item: any) => item.completed) ? (
                          <Lock className="h-4 w-4 flex-shrink-0" />
                        ) : (
                          <ChevronRight
                            className={cn(
                              "h-5 w-5 transition-transform flex-shrink-0",
                              lesson.expanded ? "-rotate-90 text-white" : ""
                            )}
                          />
                        )}
                        <span className="truncate text-left">
                          {lesson.title}
                        </span>
                      </div>
                    </button>

                    {/* Lesson Items */}
                    {lesson.expanded && !isLessonLockedFromAPI && (
                      <div className="ml-4 space-y-1 mt-1">
                        {lesson.items.map((item: any, itemIndex: number) => {
                          // Check if file is locked from API (pre-assessment requirement)
                          // but only apply this when the pre-assessment is not yet completed.
                          const isFileLockedFromAPI =
                            shouldApplyPreAssessmentLocks &&
                            (item.file?.isLocked || false);
                          
                          // Find the global index for this item using the raw manifest
                          const globalIndex = getAllContentItems(
                            courseContent
                          ).findIndex(
                            (contentItem) =>
                              contentItem.id === item.id &&
                              contentItem.lesson?.slug === lesson.id
                          );
                          
                          // Generate a truly unique key using itemIndex (guaranteed unique position in array)
                          // This prevents React key collision even if backend sends duplicate IDs/titles
                          const sanitizedTitle =
                            item.title
                              ?.replace(/\s+/g, "-")
                              .replace(/[^a-zA-Z0-9-_]/g, "") || "untitled";
                          const uniqueKey = `item-m${moduleIndex}-l${lessonIndex}-i${itemIndex}-${sanitizedTitle}`;

                          const handleItemClick = () => {
                            if (isFileLockedFromAPI && onLockedContentClick) {
                              onLockedContentClick();
                              return;
                            }
                            if (item.locked && !item.completed) return;

                            // Debug: Log item data to check SCORM fields
                            console.log("🖱️ Sidebar item clicked:", {
                              title: item.title,
                              type: item.type,
                              id: item.id,
                              path: item.path,
                              file: item.file,
                              hasScormData: !!item.file?.scorm,
                              scoId: item.file?.scorm?.sco_id,
                            });

                            // Handle SCORM content - load inline in main content area
                            const isScormContent =
                              item.type === "scorm" ||
                              item.file?.type === "scorm" ||
                              (item.file?.scorm && item.file?.scorm?.sco_id);

                            if (isScormContent && !item.file?.scorm?.sco_id) {
                              console.error(
                                "❌ SCORM content detected but no sco_id found:",
                                item
                              );
                              alert(
                                "Cannot open SCORM content: Missing SCO ID. This is a backend data issue."
                              );
                              return;
                            }

                            // Load all content (including SCORM) in the main content area
                            console.log(
                              isScormContent
                                ? "✅ Loading SCORM content inline"
                                : "📄 Loading regular content"
                            );
                            onContentSelect(item, globalIndex);
                          };

                          return (
                            <button
                              key={uniqueKey}
                              onClick={handleItemClick}
                              disabled={(item.locked || isFileLockedFromAPI) && !item.completed}
                              className={cn(
                                "w-full min-h-[55px] rounded-[5px] p-3 text-left relative",
                                item.active
                                  ? "bg-white border-b-[3px] border-[#155BE9]"
                                  : "bg-[#F4F6F8] hover:bg-[#E8EAEC] transition-colors",
                                (item.locked || isFileLockedFromAPI) &&
                                  !item.completed &&
                                  "opacity-60 cursor-not-allowed"
                              )}
                            >
                              {/* Lock icon for locked content (only if not completed) */}
                              {(item.locked || isFileLockedFromAPI) && !item.completed && (
                                <Lock className="absolute top-3 right-3 h-[10px] w-[12px] text-[#666666]" />
                              )}

                              <div className="flex items-start gap-3">
                                <div className="mt-0.5 flex-shrink-0 flex items-center gap-1.5">
                                  {/* Completion checkmark on the left side */}
                                  {item.completed && (
                                    <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                                      <circle cx="12" cy="12" r="10" fill="#1CD00C" />
                                      <path d="M8 12.5l2.5 2.5 5.5-5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                  )}
                                  {getContentIcon(item.type, item.completed)}
                                </div>

                                <div className="flex-1 min-w-0">
                                  <div
                                    className={cn(
                                      "text-xs font-medium leading-[15px] mb-1 break-words",
                                      item.active
                                        ? "text-black"
                                        : item.locked
                                        ? "text-[#7D7D7D]"
                                        : "text-black"
                                    )}
                                  >
                                    {item.type === "exam" ? (
                                      <span
                                        className={
                                          item.active
                                            ? "text-black"
                                            : item.locked
                                            ? "text-black"
                                            : "text-black"
                                        }
                                      >
                                        {item.title}
                                      </span>
                                    ) : (
                                      item.title
                                    )}
                                  </div>
                                  <div className="text-[10px] font-medium text-[#666666]">
                                    {item.duration
                                      ? `${item.duration} min`
                                      : ""}
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>
            )}
          </div>
          );
        })}
      </div>

      {/* Post-Assessment Item - Show after all modules if exists */}
      {postAssessmentStatus?.hasPostAssessment && (() => {
        const isPostAssessmentLocked = !isCourseCompleted && !postAssessmentStatus.isCompleted;
        
        return (
          <div className="mb-2 mt-4 border-t border-gray-300 pt-2 px-3">
            <button
              onClick={() => {
                // Prevent navigation if post-assessment is already completed
                if (postAssessmentStatus.isCompleted) {
                  return;
                }
                // Prevent navigation if course is not completed
                if (!isCourseCompleted) {
                  toast.info("Course Not Completed", {
                    description: "Please complete all lessons in the course before taking the post-assessment.",
                  });
                  return;
                }
                if (postAssessmentStatus.examId) {
                  router.push(`/exam/${postAssessmentStatus.examId}`);
                }
              }}
              disabled={postAssessmentStatus.isCompleted || isPostAssessmentLocked}
              className={cn(
                "w-full h-7 rounded-[5px] flex items-center justify-between px-3 text-xs font-medium",
                postAssessmentStatus.isCompleted
                  ? "bg-[#232731] text-white cursor-not-allowed opacity-60"
                  : isPostAssessmentLocked
                  ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                  : "bg-[#155BE9] text-white hover:bg-[#1247B8] transition-colors"
              )}
            >
              <div className="flex items-center gap-2 flex-1 truncate">
                {postAssessmentStatus.isCompleted ? (
                  <svg className="h-4 w-4 flex-shrink-0" viewBox="0 0 24 24" fill="none">
                    <circle cx="12" cy="12" r="10" fill="#1CD00C" />
                    <path d="M8 12.5l2.5 2.5 5.5-5.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : isPostAssessmentLocked ? (
                  <Lock className="h-4 w-4 flex-shrink-0" />
                ) : (
                  <PenTool className="h-4 w-4 flex-shrink-0" />
                )}
                <span className="truncate text-left">Post-Assessment</span>
              </div>
            </button>
          </div>
        );
      })()}

      {/* TEST RESET BUTTON - TEMPORARY - FOR TESTING */}
      <div className="p-6 flex-shrink-0 border-t border-gray-300">
        <Button
          variant="destructive"
          className="w-full justify-start text-xs font-medium p-2 mb-2"
          onClick={async () => {
            if (!confirm("⚠️ TESTING ONLY: This will reset all course progress. Are you sure?")) {
              return;
            }

            try {
              console.log("🔄 Resetting course progress for course:", courseId);
              console.log("📡 Expected endpoint: DELETE /api/unified-progress/courses/:courseId/reset");
              console.log("📡 Full URL will be:", `http://localhost:3002/api/unified-progress/courses/${courseId}/reset`);
              
              // Use the unified progress API method
              const response = await unifiedProgressAPI.resetCourseProgress(courseId);

              console.log("📥 Response received:", response);

              // Check if response indicates success
              if (response?.success) {
                const resetData = response.data;
                const lessonsReset = resetData?.lessonsReset || 0;
                
                console.log("✅ Course progress reset successfully:", {
                  courseId: resetData?.courseId,
                  lessonsReset,
                  resetAt: resetData?.resetAt,
                });

                toast.success(
                  `Course progress reset successfully${lessonsReset > 0 ? ` (${lessonsReset} lessons reset)` : ""}`
                );

                // Refresh all progress data to reflect the reset
                console.log("🔄 Refreshing progress data after reset...");
                if (unifiedProgress?.refreshHierarchicalProgress) {
                  await unifiedProgress.refreshHierarchicalProgress();
                }
                if (unifiedProgress?.refreshAllProgress) {
                  await unifiedProgress.refreshAllProgress();
                }
                if (unifiedProgress?.refreshDetailedProgress) {
                  await unifiedProgress.refreshDetailedProgress();
                }

                // Reload the page to see the reset
                setTimeout(() => {
                  window.location.reload();
                }, 1000);
              } else {
                // Unexpected response format
                console.warn("⚠️ Unexpected response format:", response);
                toast.warning("Progress reset completed, but response format was unexpected");
              }
            } catch (error: any) {
              console.error("❌ Error resetting course progress:", error);
              console.error("❌ Full error details:", {
                message: error.message,
                response: error.response,
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                config: {
                  url: error.config?.url,
                  method: error.config?.method,
                  baseURL: error.config?.baseURL,
                },
              });

              // Handle specific error cases
              if (error.response?.status === 404) {
                // 404 could mean:
                // 1. No progress record exists (user hasn't started course)
                // 2. Endpoint doesn't exist (backend not implemented) - "Cannot DELETE" message
                // 3. Course not found
                const errorMessage = error.response?.data?.message || error.message || "Not found";
                const errorData = error.response?.data || {};
                
                console.warn("⚠️ 404 Error details:", {
                  message: errorMessage,
                  courseId,
                  fullError: errorData,
                  responseData: error.response?.data,
                  note: "This could mean: (1) No progress exists, (2) Endpoint not implemented, or (3) Course not found",
                });
                
                // Check if it's a routing error (endpoint doesn't exist)
                // Express.js returns "Cannot DELETE /path" when route doesn't exist
                // Check both error.message and errorMessage for the pattern
                const isRoutingError = 
                  errorMessage.includes("Cannot DELETE") || 
                  errorMessage.includes("Cannot") && errorMessage.includes("DELETE") ||
                  error.message?.includes("Cannot DELETE") ||
                  (error.message?.includes("Cannot") && error.message?.includes("DELETE"));
                
                if (isRoutingError) {
                  toast.error(
                    "❌ Reset endpoint not found. The backend server may need to be restarted, or the route may not be registered."
                  );
                  console.error("❌ Endpoint routing error - the DELETE endpoint is not registered on the backend");
                  console.error("   Expected: DELETE /api/unified-progress/courses/:courseId/reset");
                  console.error("   Full URL: http://localhost:3002/api/unified-progress/courses/:courseId/reset");
                  console.error("   Error message:", errorMessage);
                  console.error("   Error.message:", error.message);
                  console.error("   📋 Backend Checklist:");
                  console.error("      1. Is the route registered in the unified-progress controller?");
                  console.error("      2. Is the route placed BEFORE more specific routes (like /courses/:courseId/lessons/:lessonSlug)?");
                  console.error("      3. Has the backend server been restarted after adding the route?");
                  console.error("      4. Is the unified-progress module properly imported in the main app module?");
                  console.error("      5. Try testing with curl: curl -X DELETE http://localhost:3002/api/unified-progress/courses/YOUR_COURSE_ID/reset -H 'Authorization: Bearer YOUR_TOKEN'");
                } 
                // Check if it's a "course not found" error
                else if (errorMessage.toLowerCase().includes("course not found")) {
                  toast.error("Course not found. Please check the course ID.");
                } 
                // Check if it's a "progress not found" error
                else if (errorMessage.toLowerCase().includes("progress not found") || 
                           errorMessage.toLowerCase().includes("course progress not found")) {
                  toast.info("No progress found to reset. You may not have started this course yet.");
                } 
                // Generic 404
                else {
                  toast.warning(
                    `Reset endpoint returned 404: ${errorMessage}. Check console for details.`
                  );
                }
                
                // Still refresh progress data in case there's stale data
                if (unifiedProgress?.refreshHierarchicalProgress) {
                  await unifiedProgress.refreshHierarchicalProgress();
                }
                if (unifiedProgress?.refreshAllProgress) {
                  await unifiedProgress.refreshAllProgress();
                }
              } else if (error.response?.status === 401) {
                // User not authenticated
                console.error("❌ Not authenticated (401)");
                toast.error("You must be logged in to reset course progress");
              } else {
                // Other error
                const errorMessage = 
                  error.response?.data?.message ||
                  error.message ||
                  "Failed to reset course progress. Check console for details.";
                
                toast.error(errorMessage);
              }
            }
          }}
        >
          🔄 RESET COURSE PROGRESS (TEST)
        </Button>
      </div>

      {/* DEBUG BUTTON - TEMPORARY - HIDDEN FOR DEMO */}
      {/* <div className="p-6 flex-shrink-0 border-t border-gray-300">
        <Button
          variant="outline"
          className="w-full justify-start text-xs font-medium text-red-600 p-2 mb-2"
          onClick={() => {
            console.group("🔍 SIDEBAR DEBUG - Lock Status Analysis");
            
            // 1. Check hierarchicalProgress structure
            console.log("1️⃣ hierarchicalProgress:", {
              exists: !!hierarchicalProgress,
              hasModules: hierarchicalModules.length > 0,
              modulesCount: hierarchicalModules.length,
              modules: hierarchicalModules.map((m: any) => ({
                moduleSlug: m.moduleSlug,
                totalLessons: m.totalLessons,
                completedLessons: m.completedLessons,
                completionStatus: m.completionStatus,
                lessons: m.lessons?.map((l: any) => ({
                  lessonSlug: l.lessonSlug,
                  completionStatus: l.completionStatus,
                })),
              })),
              fullObject: hierarchicalProgress,
            });

            // 2. Check progress (unifiedLessons)
            console.log("2️⃣ progress (unifiedLessons):", {
              exists: !!progress,
              hasUnifiedLessons: !!progress?.unifiedLessons,
              unifiedLessonsCount: progress?.unifiedLessons?.length || 0,
              unifiedLessons: progress?.unifiedLessons?.map((l: any) => ({
                lessonSlug: l.lessonSlug,
                completionStatus: l.completionStatus,
                moduleSlug: l.moduleSlug,
              })),
              fullObject: progress,
            });

            // 3. Check courseContent structure
            console.log("3️⃣ courseContent (manifest):", {
              exists: !!courseContent,
              hasModules: !!courseContent?.modules,
              modulesCount: courseContent?.modules?.length || 0,
              modules: courseContent?.modules?.map((m: any, idx: number) => ({
                index: idx,
                slug: m.slug,
                title: m.title,
                lessonsCount: m.lessons?.length || 0,
                lessons: m.lessons?.map((l: any) => ({
                  slug: l.slug,
                  title: l.title,
                  isLocked: l.isLocked,
                })),
              })),
            });

            // 4. Specific check for module-1 in hierarchicalProgress
            if (courseContent?.modules?.[0]) {
              const module1 = courseContent.modules[0];
              const module1Progress = hierarchicalModules.find(
                (m: any) => m.moduleSlug === module1.slug
              );
              console.log("4️⃣ Module-1 Specific Check:", {
                manifestSlug: module1.slug,
                manifestTitle: module1.title,
                foundInHierarchical: !!module1Progress,
                hierarchicalSlug: module1Progress?.moduleSlug,
                hierarchicalTotalLessons: module1Progress?.totalLessons,
                hierarchicalCompletedLessons: module1Progress?.completedLessons,
                hierarchicalStatus: module1Progress?.completionStatus,
                hierarchicalLessons: module1Progress?.lessons?.map((l: any) => ({
                  lessonSlug: l.lessonSlug,
                  completionStatus: l.completionStatus,
                })),
                // Check in unifiedLessons
                unifiedLessonsForModule1: progress?.unifiedLessons?.filter(
                  (l: any) => {
                    const manifestSlug = module1.slug?.toLowerCase();
                    const progressModuleSlug = l.moduleSlug?.toLowerCase();
                    return progressModuleSlug === manifestSlug || 
                           (manifestSlug && progressModuleSlug?.includes(manifestSlug)) ||
                           (progressModuleSlug && manifestSlug?.includes(progressModuleSlug));
                  }
                ),
              });
            }

            // 5. Check for module-2 locking decision
            if (courseContent?.modules?.[1]) {
              const module2 = courseContent.modules[1];
              const module1 = courseContent.modules[0];
              const module1Progress = hierarchicalModules.find(
                (m: any) => m.moduleSlug === module1.slug
              );
              
              console.log("5️⃣ Module-2 Locking Decision:", {
                module2Slug: module2.slug,
                module2Title: module2.title,
                previousModuleSlug: module1.slug,
                previousModuleTitle: module1.title,
                // Hierarchical check
                hierarchicalCheck: {
                  found: !!module1Progress,
                  totalLessons: module1Progress?.totalLessons,
                  completedLessons: module1Progress?.completedLessons,
                  allCompleted: module1Progress?.totalLessons === module1Progress?.completedLessons,
                },
                // Unified progress fallback check
                unifiedProgressCheck: (() => {
                  const module1Lessons = module1.lessons || [];
                  const allCompleted = module1Lessons.every((lesson: any) => {
                    const lessonProgress = progress?.unifiedLessons?.find(
                      (l: any) => {
                        const manifestSlug = lesson.slug?.toLowerCase();
                        const progressSlug = l.lessonSlug?.toLowerCase();
                        if (manifestSlug === progressSlug) return true;
                        if (manifestSlug && progressSlug) {
                          return progressSlug.includes(manifestSlug) || manifestSlug.includes(progressSlug);
                        }
                        return false;
                      }
                    );
                    return lessonProgress?.completionStatus === 'completed';
                  });
                  return {
                    module1LessonsCount: module1Lessons.length,
                    allLessonsCompleted: allCompleted,
                    lessonDetails: module1Lessons.map((lesson: any) => {
                      const lessonProgress = progress?.unifiedLessons?.find(
                        (l: any) => {
                          const manifestSlug = lesson.slug?.toLowerCase();
                          const progressSlug = l.lessonSlug?.toLowerCase();
                          if (manifestSlug === progressSlug) return true;
                          if (manifestSlug && progressSlug) {
                            return progressSlug.includes(manifestSlug) || manifestSlug.includes(progressSlug);
                          }
                          return false;
                        }
                      );
                      return {
                        manifestSlug: lesson.slug,
                        foundInProgress: !!lessonProgress,
                        progressSlug: lessonProgress?.lessonSlug,
                        completionStatus: lessonProgress?.completionStatus,
                        isCompleted: lessonProgress?.completionStatus === 'completed',
                      };
                    }),
                  };
                })(),
                // Final decision
                shouldBeLocked: !(
                  (module1Progress?.totalLessons === module1Progress?.completedLessons) ||
                  (progress?.unifiedLessons && (() => {
                    const module1Lessons = module1.lessons || [];
                    return module1Lessons.every((lesson: any) => {
                      const lessonProgress = progress.unifiedLessons.find(
                        (l: any) => {
                          const manifestSlug = lesson.slug?.toLowerCase();
                          const progressSlug = l.lessonSlug?.toLowerCase();
                          if (manifestSlug === progressSlug) return true;
                          if (manifestSlug && progressSlug) {
                            return progressSlug.includes(manifestSlug) || manifestSlug.includes(progressSlug);
                          }
                          return false;
                        }
                      );
                      return lessonProgress?.completionStatus === 'completed';
                    });
                  })())
                ),
              });
            }

            console.groupEnd();
          }}
        >
          🔍 DEBUG LOCK STATUS
        </Button>
      </div> */}

      {/* Logout */}
      <div className="p-6 flex-shrink-0">
        <Button
          variant="ghost"
          className="w-full justify-start text-xs font-medium text-[#7D7D7D] p-0"
          onClick={logout}
        >
          <LogOut className="h-4 w-4 mr-2" />
          Log Out
        </Button>
      </div>
    </aside>
  );
}
