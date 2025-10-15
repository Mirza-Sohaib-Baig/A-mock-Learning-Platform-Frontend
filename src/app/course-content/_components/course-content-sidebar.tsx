"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { getAllContentItems } from "@/lib/course-content-utils";
import { cn } from "@/lib/utils";
import { CourseFileType } from "@/types/course-file-type";
import {
  BookOpen,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Lock,
  LogOut,
  PenTool,
  Play,
  PlayCircle,
} from "lucide-react";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useUnifiedProgress } from "../_contexts/unified-progress-context";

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
}

export function CourseContentSidebar({
  courseContent,
  onContentSelect,
  activeFileIndex,
  detailedProgress: propDetailedProgress,
  isLessonUnlocked: propIsLessonUnlocked,
}: CourseContentSidebarProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const unifiedProgress = useUnifiedProgress();
  const params = useParams();
  const courseId = params.courseId as string;

  // Use progress data from props if available, otherwise use unified context
  const detailedProgress =
    propDetailedProgress || unifiedProgress?.detailedProgress;
  const hierarchicalProgress = unifiedProgress?.hierarchicalProgress;
  const isLessonUnlocked =
    propIsLessonUnlocked || unifiedProgress?.isLessonUnlocked || (() => true);

  // Debug: Log progress data (hierarchical API only)
  console.log("🔍 Sidebar - Progress Data Check (hierarchical API only):", {
    hasHierarchicalProgress: !!hierarchicalProgress,
    hierarchicalModulesCount: hierarchicalProgress?.modules?.length,
    hierarchicalProgress: hierarchicalProgress
      ? {
          totalModules: hierarchicalProgress.totalModules,
          totalLessons: hierarchicalProgress.totalLessons,
          completedModules: hierarchicalProgress.completedModules,
          completedLessons: hierarchicalProgress.completedLessons,
          modules: hierarchicalProgress.modules?.map((m: any) => ({
            slug: m.moduleSlug,
            status: m.completionStatus,
            lessonsCount: m.lessons?.length,
          })),
        }
      : null,
    hasIsLessonUnlocked: typeof isLessonUnlocked === "function",
    timestamp: new Date().toISOString(),
  });

  // Add debugging for progress changes
  useEffect(() => {
    console.log("Sidebar - hierarchicalProgress changed:", {
      hasProgress: !!hierarchicalProgress,
      modulesCount: hierarchicalProgress?.modules?.length,
      timestamp: new Date().toISOString(),
    });
  }, [hierarchicalProgress]);

  // Convert raw manifest to processed modules for display
  const processedModules = useMemo(() => {
    if (!courseContent || !courseContent.modules) return [];

    // Get all content items to find the active one
    const allItems = getAllContentItems(courseContent);
    const activeItem = allItems[activeFileIndex];

    console.log(
      "🔄 Sidebar - Re-computing processedModules (hierarchical API only)"
    );
    console.log(
      "Sidebar - Processing modules with activeFileIndex:",
      activeFileIndex
    );
    console.log("Sidebar - Active item:", activeItem);
    console.log("Sidebar - hierarchicalProgress:", hierarchicalProgress);
    console.log(
      "Sidebar - hierarchicalProgress.modules:",
      hierarchicalProgress?.modules
    );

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
      if (moduleIndex > 0 && hierarchicalProgress?.modules) {
        // Check all previous modules
        for (let i = 0; i < moduleIndex; i++) {
          const prevModuleInManifest = courseContent.modules[i];
          const prevModuleProgress = hierarchicalProgress.modules.find(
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

      if (hierarchicalProgress?.modules) {
        // BEST: Use hierarchical progress API (has explicit module completion status)
        const moduleProgress = hierarchicalProgress.modules.find(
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

          console.log("✅ Sidebar - Module completion from hierarchical API:", {
            moduleSlug: module.slug,
            moduleIndex,
            backendStatus: moduleProgress.completionStatus,
            totalLessons: moduleProgress.totalLessons,
            completedLessons: moduleProgress.completedLessons,
            allLessonsCompleted,
            allPreviousModulesCompleted,
            finalModuleCompleted: moduleCompleted,
            note: !allPreviousModulesCompleted
              ? "Previous module not complete"
              : allLessonsCompleted
              ? "All lessons completed"
              : `Only ${moduleProgress.completedLessons}/${moduleProgress.totalLessons} completed`,
          });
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

        // Check if ALL lessons in previous module are completed using hierarchical progress API only
        let completedCount = 0;
        let totalLessonsInPreviousModule = 0;

        if (hierarchicalProgress?.modules) {
          const previousModuleProgress = hierarchicalProgress.modules.find(
            (m: any) => m.moduleSlug === previousModule.slug
          );
          if (previousModuleProgress) {
            completedCount = previousModuleProgress.completedLessons;
            totalLessonsInPreviousModule = previousModuleProgress.totalLessons;
            previousModuleAllLessonsCompleted =
              completedCount === totalLessonsInPreviousModule;
          } else {
            // Module not found in progress - not completed
            previousModuleAllLessonsCompleted = false;
          }
        } else {
          // No hierarchical progress - lock by default
          previousModuleAllLessonsCompleted = false;
        }

        console.log(
          "🔒 Sidebar - STRICT Module locking check (hierarchical API only):",
          {
            moduleSlug: module.slug,
            moduleIndex,
            previousModuleSlug: previousModule.slug,
            previousModuleTotalLessons: totalLessonsInPreviousModule,
            previousModuleCompletedLessons: completedCount,
            allCompleted: previousModuleAllLessonsCompleted,
            moduleLocked: !previousModuleAllLessonsCompleted,
            note:
              totalLessonsInPreviousModule > 0
                ? `Need ${totalLessonsInPreviousModule} completed, found ${completedCount}`
                : "Module not in progress API",
          }
        );

        moduleLocked = !previousModuleAllLessonsCompleted;
      }

      console.log(`🔍 Module ${module.slug} final status:`, {
        locked: moduleLocked,
        completed: moduleCompleted,
        moduleIndex,
      });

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
            console.log(
              "Sidebar - STRICT: Lesson locked because module is locked:",
              {
                lessonSlug: lesson.slug,
                moduleSlug: module.slug,
                moduleLocked,
              }
            );
          } else if (lessonIndex === 0 && moduleIndex === 0) {
            // First lesson of first module is always unlocked
            isLocked = false;
            console.log(
              "Sidebar - STRICT: First lesson of first module is unlocked:",
              lesson.slug
            );
          } else if (lessonIndex === 0) {
            // First lesson of any other module (module is not locked, so it's unlocked)
            isLocked = false;
            console.log(
              "Sidebar - STRICT: First lesson of unlocked module is accessible:",
              lesson.slug
            );
          } else {
            // For other lessons: check if previous lesson in THIS module is completed
            // Only use hierarchical progress API
            const previousLesson = module.lessons[lessonIndex - 1];
            let previousLessonCompleted = false;

            // Check hierarchical progress API for previous lesson completion
            if (hierarchicalProgress?.modules) {
              const moduleProgress = hierarchicalProgress.modules.find(
                (m: any) => m.moduleSlug === module.slug
              );
              if (moduleProgress && moduleProgress.lessons) {
                const previousLessonProgress = moduleProgress.lessons.find(
                  (l: any) => l.lessonSlug === previousLesson.slug
                );
                previousLessonCompleted =
                  previousLessonProgress?.completionStatus === "completed";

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

            // If previous lesson is not completed in hierarchical API, lock this lesson
            isLocked = !previousLessonCompleted;
            console.log(
              "Sidebar - STRICT: Sequential lesson check (hierarchical API only):",
              {
                lessonSlug: lesson.slug,
                lessonIndex,
                previousLessonSlug: previousLesson.slug,
                previousLessonCompleted,
                isLocked,
                note: previousLessonCompleted
                  ? "Previous completed, unlocking"
                  : "Previous not completed, locking",
              }
            );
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

              if (hierarchicalProgress?.modules) {
                // BEST: Use hierarchical progress API
                const moduleProgress = hierarchicalProgress.modules.find(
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

                        console.log(
                          "✅ Sidebar - Individual file completion from files array:",
                          {
                            filePath: file.path,
                            fileTitle: file.title,
                            lessonSlug: lesson.slug,
                            moduleSlug: module.slug,
                            fileProgress,
                            moduleLocked,
                            finalCompleted: isCompleted,
                          }
                        );
                      } else {
                        // File not found in progress data, not completed
                        isCompleted = false;

                        console.log(
                          "⚠️ Sidebar - File not found in progress data:",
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

                      console.log(
                        "⚠️ Sidebar - No files array data available:",
                        {
                          lessonSlug: lesson.slug,
                          moduleSlug: module.slug,
                          backendStatus: lessonProgress.completionStatus,
                          hasFilesArray: !!lessonProgress.files,
                          note: "Lesson completed but no individual file progress data available",
                        }
                      );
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
    // Force re-render when lesson statuses change from hierarchical progress only
    JSON.stringify(
      hierarchicalProgress?.modules?.map((m: any) => ({
        moduleSlug: m.moduleSlug,
        moduleStatus: m.completionStatus,
        lessons: m.lessons?.map((l: any) => ({
          slug: l.lessonSlug,
          status: l.completionStatus,
        })),
      }))
    ),
    isLessonUnlocked,
  ]);

  // Use processedModules directly instead of separate state
  const [expandedState, setExpandedState] = useState<{
    [key: string]: boolean;
  }>({});

  // Initialize expanded state based on processedModules
  useEffect(() => {
    const newExpandedState: { [key: string]: boolean } = {};
    processedModules.forEach((module: any) => {
      newExpandedState[`module-${module.id}`] = module.expanded;
      module.lessons.forEach((lesson: any) => {
        newExpandedState[`lesson-${module.id}-${lesson.id}`] = lesson.expanded;
      });
    });
    setExpandedState(newExpandedState);
  }, [processedModules]);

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
    console.log(
      "CourseContentSidebar - modules updated (hierarchical API only):",
      {
        moduleCount: modules.length,
        hierarchicalProgressExists: !!hierarchicalProgress,
        hierarchicalModulesCount: hierarchicalProgress?.modules?.length,
        timestamp: new Date().toISOString(),
      }
    );
  }, [modules.length, hierarchicalProgress?.modules?.length]);

  const toggleModule = (moduleId: string) => {
    setExpandedState((prev) => ({
      ...prev,
      [`module-${moduleId}`]: !prev[`module-${moduleId}`],
    }));
  };

  const toggleLesson = (moduleId: string, lessonId: string) => {
    setExpandedState((prev) => ({
      ...prev,
      [`lesson-${moduleId}-${lessonId}`]:
        !prev[`lesson-${moduleId}-${lessonId}`],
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

      {/* Back to Courses */}
      <div className="px-3 mb-4 flex-shrink-0">
        <Button
          variant="ghost"
          className="w-full h-7 bg-[#F4F6F8] rounded-[5px] flex items-center justify-start gap-2 text-xs font-medium text-[#7D7D7D] p-0 pl-4"
          onClick={() => router.push("/courses")}
        >
          <ChevronLeft className="h-3 w-4 text-[#7D7D7D]" />
          Back to Courses
        </Button>
      </div>

      {/* Course Content Label */}
      <div className="px-3 mb-2 flex-shrink-0">
        <span className="text-sm font-normal text-black">Course Content</span>
      </div>

      {/* Content Navigation */}
      <div className="flex-1 px-3 space-y-1 overflow-y-auto min-h-0">
        {modules.map((module: any, moduleIndex: number) => (
          <div key={module.id}>
            {/* Module Header */}
            <button
              onClick={() => !module.locked && toggleModule(module.id)}
              disabled={module.locked}
              className={cn(
                "w-full h-7 rounded-[5px] flex items-center justify-between px-3 text-xs font-medium relative",
                module.locked
                  ? "bg-[#F0F0F0] text-[#999999] cursor-not-allowed opacity-60"
                  : "bg-[#F4F6F8] text-[#7D7D7D] hover:bg-[#E8EAEC] transition-colors"
              )}
            >
              <span className="truncate flex-1 text-left">{module.title}</span>
              <div className="flex items-center gap-2">
                {/* Module completion checkmark */}
                {module.completed && (
                  <CheckCircle className="h-4 w-4 text-green-500 bg-white rounded-full flex-shrink-0 drop-shadow-sm" />
                )}
                {module.locked ? (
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
            {module.expanded && (
              <div className="ml-3 space-y-1 mt-1">
                {module.lessons.map((lesson: any, lessonIndex: number) => (
                  <div key={lesson.id}>
                    {/* Lesson Header */}
                    <button
                      onClick={() => {
                        // Allow clicking on completed lessons even if locked
                        const hasCompletedItems = lesson.items.some(
                          (item: any) => item.completed
                        );
                        if (!lesson.locked || hasCompletedItems) {
                          toggleLesson(module.id, lesson.id);
                        }
                      }}
                      disabled={
                        lesson.locked &&
                        !lesson.items.some((item: any) => item.completed)
                      }
                      className={cn(
                        "w-full h-7 rounded-[5px] flex items-center justify-between px-4 text-xs font-medium",
                        lesson.locked &&
                          !lesson.items.some((item: any) => item.completed)
                          ? "bg-[#F0F0F0] text-[#999999] cursor-not-allowed opacity-60"
                          : lesson.id === "lesson-intro"
                          ? "bg-[#232731] text-white"
                          : "bg-[#F4F6F8] text-[#7D7D7D] hover:bg-[#E8EAEC] transition-colors"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        {lesson.locked &&
                        !lesson.items.some((item: any) => item.completed) ? (
                          <Lock className="h-4 w-4 flex-shrink-0" />
                        ) : (
                          <ChevronRight
                            className={cn(
                              "h-5 w-5 transition-transform flex-shrink-0",
                              lesson.expanded ? "-rotate-90" : ""
                            )}
                          />
                        )}
                        <span className="truncate flex-1 text-left">
                          {lesson.title}
                        </span>
                        {/* Lesson completion checkmark */}
                        {(() => {
                          const allItemsCompleted = lesson.items.every(
                            (item: any) => item.completed
                          );
                          const hasItems = lesson.items.length > 0;
                          const showCheckmark = allItemsCompleted && hasItems;

                          console.log(
                            `✓ Lesson ${lesson.id} checkmark check:`,
                            {
                              allItemsCompleted,
                              hasItems,
                              showCheckmark,
                              itemsCount: lesson.items.length,
                              completedItemsCount: lesson.items.filter(
                                (i: any) => i.completed
                              ).length,
                              items: lesson.items.map((i: any) => ({
                                id: i.id,
                                completed: i.completed,
                              })),
                            }
                          );

                          return showCheckmark ? (
                            <CheckCircle className="h-4 w-4 text-green-500 bg-white rounded-full flex-shrink-0 drop-shadow-sm" />
                          ) : null;
                        })()}
                      </div>
                    </button>

                    {/* Lesson Items */}
                    {lesson.expanded && (
                      <div className="ml-4 space-y-1 mt-1">
                        {lesson.items.map((item: any, itemIndex: number) => {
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

                          console.log("🔑 Sidebar item - key generation:", {
                            itemId: item.id,
                            itemTitle: item.title,
                            moduleIndex,
                            lessonIndex,
                            itemIndex,
                            lessonId: lesson.id,
                            globalIndex,
                            generatedKey: uniqueKey,
                            fullItem: item,
                          });

                          const handleItemClick = () => {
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
                              disabled={item.locked && !item.completed}
                              className={cn(
                                "w-full min-h-[55px] rounded-[5px] p-3 text-left relative",
                                item.active
                                  ? "bg-white border-b-[3px] border-[#155BE9]"
                                  : "bg-[#F4F6F8] hover:bg-[#E8EAEC] transition-colors",
                                item.locked &&
                                  !item.completed &&
                                  "opacity-60 cursor-not-allowed"
                              )}
                            >
                              {/* Lock icon for locked content (only if not completed) */}
                              {item.locked && !item.completed && (
                                <Lock className="absolute top-3 right-3 h-[10px] w-[12px] text-[#666666]" />
                              )}

                              <div className="flex items-start gap-3">
                                <div className="mt-0.5 flex-shrink-0">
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

                              {/* Completion checkmark in bottom right corner */}
                              {item.completed && (
                                <div className="absolute bottom-2 right-2">
                                  <CheckCircle className="h-4 w-4 text-green-500 bg-white rounded-full drop-shadow-sm" />
                                </div>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>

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
