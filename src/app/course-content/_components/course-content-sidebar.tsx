"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { getAllContentItems } from "@/lib/course-content-utils";
import { cn } from "@/lib/utils";
import { CourseFileType } from "@/types/course-file-type";
import { BookOpen, CheckCircle, ChevronLeft, ChevronRight, Lock, LogOut, PenTool, PlayCircle } from "lucide-react";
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
  const detailedProgress = propDetailedProgress || unifiedProgress?.detailedProgress;
  const hierarchicalProgress = unifiedProgress?.hierarchicalProgress;
  const isLessonUnlocked = propIsLessonUnlocked || unifiedProgress?.isLessonUnlocked || (() => true);

  // Debug: Log progress data
  console.log('🔍 Sidebar - Progress Data Check:', {
    hasDetailedProgress: !!detailedProgress,
    hasUnifiedLessons: !!detailedProgress?.unifiedLessons,
    unifiedLessonsCount: detailedProgress?.unifiedLessons?.length,
    unifiedLessons: detailedProgress?.unifiedLessons?.map((l: any) => ({
      slug: l.lessonSlug,
      status: l.completionStatus,
      progress: l.progressPercentage
    })),
    hasHierarchicalProgress: !!hierarchicalProgress,
    hierarchicalModulesCount: hierarchicalProgress?.modules?.length,
    hierarchicalProgress: hierarchicalProgress ? {
      totalModules: hierarchicalProgress.totalModules,
      totalLessons: hierarchicalProgress.totalLessons,
      completedModules: hierarchicalProgress.completedModules,
      completedLessons: hierarchicalProgress.completedLessons,
      modules: hierarchicalProgress.modules?.map((m: any) => ({
        slug: m.moduleSlug,
        status: m.completionStatus,
        lessonsCount: m.lessons?.length
      }))
    } : null,
    hasIsLessonUnlocked: typeof isLessonUnlocked === 'function',
    timestamp: new Date().toISOString()
  });

  // Add debugging for progress changes
  useEffect(() => {
    console.log('Sidebar - detailedProgress changed:', {
      hasProgress: !!detailedProgress,
      unifiedLessons: detailedProgress?.unifiedLessons?.length,
      modules: detailedProgress?.modules?.length,
      timestamp: new Date().toISOString()
    });
  }, [detailedProgress]);
  
  // Convert raw manifest to processed modules for display
  const processedModules = useMemo(() => {
    if (!courseContent || !courseContent.modules) return [];
    
    // Get all content items to find the active one
    const allItems = getAllContentItems(courseContent);
    const activeItem = allItems[activeFileIndex];
    
    console.log('🔄 Sidebar - Re-computing processedModules with timestamp:', detailedProgress?._timestamp);
    console.log('Sidebar - Processing modules with activeFileIndex:', activeFileIndex);
    console.log('Sidebar - Active item:', activeItem);
    console.log('Sidebar - detailedProgress:', detailedProgress);
    console.log('Sidebar - detailedProgress.modules:', detailedProgress?.modules);
    
    return courseContent.modules.map((module: any, moduleIndex: number) => {
      // Check if this module contains the active lesson
      const hasActiveLesson = activeItem && module.lessons.some((lesson: any) => 
        lesson.slug === activeItem.lesson?.slug
      );
      
      // Check if all lessons in this module are completed
      // Priority: hierarchicalProgress > detailedProgress.unifiedLessons > summary API
      let moduleCompleted = false;
      
      if (hierarchicalProgress?.modules) {
        // BEST: Use hierarchical progress API (has explicit module completion status)
        const moduleProgress = hierarchicalProgress.modules.find((m: any) => m.moduleSlug === module.slug);
        if (moduleProgress) {
          moduleCompleted = moduleProgress.completionStatus === 'completed';
          console.log('✅ Sidebar - Module completion from hierarchical API:', {
            moduleSlug: module.slug,
            completionStatus: moduleProgress.completionStatus,
            moduleCompleted,
            totalLessons: moduleProgress.totalLessons,
            completedLessons: moduleProgress.completedLessons
          });
        }
      } else if (detailedProgress?.unifiedLessons && Array.isArray(detailedProgress.unifiedLessons) && module.lessons.length > 0) {
        // FALLBACK 1: Check if all lessons in this module are completed
        const completedLessonsCount = module.lessons.filter((lesson: any) => {
          const lessonProgress = detailedProgress.unifiedLessons.find((l: any) => l.lessonSlug === lesson.slug);
          return lessonProgress && lessonProgress.completionStatus === 'completed';
        }).length;
        
        moduleCompleted = completedLessonsCount === module.lessons.length;
        console.log('✅ Sidebar - Module completion check (detailedProgress):', {
          moduleSlug: module.slug,
          totalLessons: module.lessons.length,
          completedLessons: completedLessonsCount,
          moduleCompleted
        });
      } else if (unifiedProgress?.courseProgress?.lessonProgress && module.lessons.length > 0) {
        // FALLBACK 2: Use summary API
        const completedLessons = module.lessons.filter((lesson: any) => {
          const lessonProgress = unifiedProgress?.courseProgress?.lessonProgress[lesson.slug];
          return lessonProgress && lessonProgress.completionStatus === 'completed';
        });
        moduleCompleted = completedLessons.length === module.lessons.length;
        console.log('✅ Sidebar - Module completion check (summary):', {
          moduleSlug: module.slug,
          totalLessons: module.lessons.length,
          completedLessons: completedLessons.length,
          moduleCompleted
        });
      }
      
      // STRICT: Module-level locking for hierarchical learning
      // Enforce sequential learning: must complete ALL lessons in previous module
      let moduleLocked = false;
      if (moduleIndex > 0) {
        const previousModule = courseContent.modules[moduleIndex - 1];
        let previousModuleAllLessonsCompleted = true;
        
        // Check if ALL lessons in previous module are completed
        if (detailedProgress?.unifiedLessons) {
          // Count how many lessons from previous module are completed
          const previousModuleLessonSlugs = previousModule.lessons.map((l: any) => l.slug);
          const completedCount = previousModuleLessonSlugs.filter((slug: string) => {
            const lessonProgress = detailedProgress.unifiedLessons?.find((l: any) => l.lessonSlug === slug);
            return lessonProgress?.completionStatus === 'completed';
          }).length;
          
          previousModuleAllLessonsCompleted = completedCount === previousModuleLessonSlugs.length;
          
          console.log('🔒 Sidebar - STRICT Module locking check:', {
            moduleSlug: module.slug,
            moduleIndex,
            previousModuleSlug: previousModule.slug,
            previousModuleTotalLessons: previousModuleLessonSlugs.length,
            previousModuleCompletedLessons: completedCount,
            allCompleted: previousModuleAllLessonsCompleted,
            moduleLocked: !previousModuleAllLessonsCompleted
          });
        } else if (unifiedProgress?.courseProgress?.lessonProgress && previousModule.lessons.length > 0) {
          // Fallback: check using summary API
          const completedLessons = previousModule.lessons.filter((lesson: any) => {
            const lessonProgress = unifiedProgress?.courseProgress?.lessonProgress[lesson.slug];
            return lessonProgress && lessonProgress.completionStatus === 'completed';
          });
          previousModuleAllLessonsCompleted = completedLessons.length === previousModule.lessons.length;
        }
        
        moduleLocked = !previousModuleAllLessonsCompleted;
      }
      
      console.log(`🔍 Module ${module.slug} final status:`, {
        locked: moduleLocked,
        completed: moduleCompleted,
        moduleIndex
      });
      
      return {
        id: module.slug,
        title: module.title,
        completed: moduleCompleted, // Add completion status to module
        locked: moduleLocked, // Add locking status to module
        lessons: module.lessons.map((lesson: any, lessonIndex: number) => {
          // Check if this lesson contains the active file
          const hasActiveFile = activeItem && lesson.slug === activeItem.lesson?.slug;
          
          // STRICT: Check if this lesson is locked for sequential learning
          let isLocked = false;
          
          // First check if the module itself is locked
          if (moduleLocked) {
            isLocked = true;
            console.log('Sidebar - STRICT: Lesson locked because module is locked:', {
              lessonSlug: lesson.slug,
              moduleSlug: module.slug,
              moduleLocked
            });
          } else if (lessonIndex === 0 && moduleIndex === 0) {
            // First lesson of first module is always unlocked
            isLocked = false;
            console.log('Sidebar - STRICT: First lesson of first module is unlocked:', lesson.slug);
          } else if (lessonIndex === 0) {
            // First lesson of any other module (module is not locked, so it's unlocked)
            isLocked = false;
            console.log('Sidebar - STRICT: First lesson of unlocked module is accessible:', lesson.slug);
          } else {
            // For other lessons: check if previous lesson in THIS module is completed
            const previousLesson = module.lessons[lessonIndex - 1];
            let previousLessonCompleted = false;
            
            if (detailedProgress?.unifiedLessons) {
              const previousLessonProgress = detailedProgress.unifiedLessons.find((l: any) => l.lessonSlug === previousLesson.slug);
              previousLessonCompleted = previousLessonProgress?.completionStatus === 'completed';
              
              // 🔍 DETAILED DEBUG for lesson-1-2
              if (lesson.slug === 'lesson-1-2') {
                console.error('🔍 DEBUG LESSON-1-2 LOCKING:', {
                  currentLessonSlug: lesson.slug,
                  previousLessonSlug: previousLesson.slug,
                  previousLessonProgress,
                  previousLessonStatus: previousLessonProgress?.completionStatus,
                  previousLessonCompleted,
                  isLocked: !previousLessonCompleted,
                  allUnifiedLessons: detailedProgress.unifiedLessons.map((l: any) => ({
                    slug: l.lessonSlug,
                    status: l.completionStatus
                  }))
                });
              }
            } else if (unifiedProgress?.courseProgress?.lessonProgress) {
              const previousLessonProgress = unifiedProgress?.courseProgress?.lessonProgress[previousLesson.slug];
              previousLessonCompleted = previousLessonProgress?.completionStatus === 'completed';
            }
            
            isLocked = !previousLessonCompleted;
            console.log('Sidebar - STRICT: Sequential lesson check:', {
              lessonSlug: lesson.slug,
              lessonIndex,
              previousLessonSlug: previousLesson.slug,
              previousLessonCompleted,
              isLocked
            });
          }
          
          return {
            id: lesson.slug,
            title: lesson.title,
            locked: isLocked, // Add locking status to lesson
            items: lesson.files.map((file: any) => {
              const globalIndex = allItems.findIndex(item => 
                item.id === (file.path || `lesson-${lesson.slug}-${file.type}`) && 
                item.lesson?.slug === lesson.slug
              );
              
              // Check completion status from progress API
              // Priority: hierarchicalProgress > detailedProgress.unifiedLessons > summary API
              let isCompleted = false;
              
              if (hierarchicalProgress?.modules) {
                // BEST: Use hierarchical progress API
                const moduleProgress = hierarchicalProgress.modules.find((m: any) => m.moduleSlug === module.slug);
                if (moduleProgress) {
                  const lessonProgress = moduleProgress.lessons.find((l: any) => l.lessonSlug === lesson.slug);
                  if (lessonProgress) {
                    isCompleted = lessonProgress.completionStatus === 'completed';
                    console.log('✅ Sidebar - Lesson completion from hierarchical API:', {
                      lessonSlug: lesson.slug,
                      moduleSlug: module.slug,
                      completionStatus: lessonProgress.completionStatus,
                      isCompleted
                    });
                  }
                }
              } else if (detailedProgress?.unifiedLessons && Array.isArray(detailedProgress.unifiedLessons)) {
                // FALLBACK 1: Use unifiedLessons array to check completion
                const lessonProgress = detailedProgress.unifiedLessons.find((l: any) => l.lessonSlug === lesson.slug);
                if (lessonProgress) {
                  isCompleted = lessonProgress.completionStatus === 'completed';
                  console.log('✅ Sidebar - Lesson completion from unifiedLessons:', {
                    lessonSlug: lesson.slug,
                    completionStatus: lessonProgress.completionStatus,
                    isCompleted
                  });
                }
              } else if (unifiedProgress?.courseProgress?.lessonProgress && lesson.slug) {
                // FALLBACK 2: Use summary API
                const lessonProgress = unifiedProgress?.courseProgress?.lessonProgress[lesson.slug];
                if (lessonProgress) {
                  isCompleted = lessonProgress.completionStatus === 'completed';
                  console.log('✅ Sidebar - Lesson completion from summary:', {
                    lessonSlug: lesson.slug,
                    completionStatus: lessonProgress.completionStatus,
                    isCompleted
                  });
                }
              }

              return {
                id: file.path || `lesson-${lesson.slug}-${file.type}`,
                title: file.title,
                type: file.type,
                duration: file.meta?.duration_sec?.toString(),
                completed: isCompleted,
                locked: isLocked, // Inherit lesson's locked status
                active: globalIndex === activeFileIndex,
                file: file,
                lesson: lesson
              };
            }),
            expanded: hasActiveFile || lessonIndex === 0 // Expand active lesson or first lesson
          };
        }),
        expanded: hasActiveLesson || moduleIndex === 0 // Expand active module or first module
      };
    });
  }, [
    courseContent, 
    activeFileIndex, 
    unifiedProgress?.courseProgress, 
    detailedProgress, 
    detailedProgress?.unifiedLessons,
    detailedProgress?._timestamp, // Watch for timestamp changes to detect updates
    hierarchicalProgress,
    // Force re-render when lesson statuses change (from detailedProgress OR hierarchicalProgress)
    JSON.stringify(detailedProgress?.unifiedLessons?.map((l: any) => ({ slug: l.lessonSlug, status: l.completionStatus }))),
    JSON.stringify(hierarchicalProgress?.modules?.map((m: any) => ({ 
      moduleSlug: m.moduleSlug, 
      moduleStatus: m.completionStatus,
      lessons: m.lessons?.map((l: any) => ({ slug: l.lessonSlug, status: l.completionStatus }))
    }))),
    isLessonUnlocked
  ]);
  
  // Use processedModules directly instead of separate state
  const [expandedState, setExpandedState] = useState<{[key: string]: boolean}>({});
  
  // Initialize expanded state based on processedModules
  useEffect(() => {
    const newExpandedState: {[key: string]: boolean} = {};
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
      expanded: expandedState[`lesson-${module.id}-${lesson.id}`] ?? lesson.expanded
    }))
  }));

  // Debug: Log progress-related changes
  useEffect(() => {
    console.log('CourseContentSidebar - modules updated:', {
      moduleCount: modules.length,
      detailedProgressExists: !!detailedProgress,
      unifiedLessonsCount: detailedProgress?.unifiedLessons?.length,
      timestamp: new Date().toISOString()
    });
  }, [modules.length, detailedProgress?.unifiedLessons?.length]);

  const toggleModule = (moduleId: string) => {
    setExpandedState(prev => ({
      ...prev,
      [`module-${moduleId}`]: !prev[`module-${moduleId}`]
    }));
  };

  const toggleLesson = (moduleId: string, lessonId: string) => {
    setExpandedState(prev => ({
      ...prev,
      [`lesson-${moduleId}-${lessonId}`]: !prev[`lesson-${moduleId}-${lessonId}`]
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
          onClick={() => router.push('/courses')}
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
        {modules.map((module: any) => (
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
                {module.lessons.map((lesson: any) => (
                  <div key={lesson.id}>
                    {/* Lesson Header */}
                    <button
                      onClick={() => {
                        // Allow clicking on completed lessons even if locked
                        const hasCompletedItems = lesson.items.some((item: any) => item.completed);
                        if (!lesson.locked || hasCompletedItems) {
                          toggleLesson(module.id, lesson.id);
                        }
                      }}
                      disabled={lesson.locked && !lesson.items.some((item: any) => item.completed)}
                      className={cn(
                        "w-full h-7 rounded-[5px] flex items-center justify-between px-4 text-xs font-medium",
                        lesson.locked && !lesson.items.some((item: any) => item.completed)
                          ? "bg-[#F0F0F0] text-[#999999] cursor-not-allowed opacity-60"
                          : lesson.id === "lesson-intro"
                          ? "bg-[#232731] text-white"
                          : "bg-[#F4F6F8] text-[#7D7D7D] hover:bg-[#E8EAEC] transition-colors"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        {lesson.locked && !lesson.items.some((item: any) => item.completed) ? (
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
                          const allItemsCompleted = lesson.items.every((item: any) => item.completed);
                          const hasItems = lesson.items.length > 0;
                          const showCheckmark = allItemsCompleted && hasItems;
                          
                          console.log(`✓ Lesson ${lesson.id} checkmark check:`, {
                            allItemsCompleted,
                            hasItems,
                            showCheckmark,
                            itemsCount: lesson.items.length,
                            completedItemsCount: lesson.items.filter((i: any) => i.completed).length,
                            items: lesson.items.map((i: any) => ({ id: i.id, completed: i.completed }))
                          });
                          
                          return showCheckmark ? (
                            <CheckCircle className="h-4 w-4 text-green-500 bg-white rounded-full flex-shrink-0 drop-shadow-sm" />
                          ) : null;
                        })()}
                      </div>
                    </button>

                    {/* Lesson Items */}
                    {lesson.expanded && (
                      <div className="ml-4 space-y-1 mt-1">
                        {lesson.items.map((item: any, itemIndex: any) => {
                          // Find the global index for this item using the raw manifest
                          const globalIndex = getAllContentItems(courseContent).findIndex(contentItem => 
                            contentItem.id === item.id && contentItem.lesson?.slug === lesson.id
                          );
                          
                          console.log('Sidebar item click - calculating globalIndex:', {
                            itemId: item.id,
                            lessonId: lesson.id,
                            globalIndex,
                            itemTitle: item.title,
                            courseContentModules: courseContent?.modules?.length
                          });
                          
                          return (
                            <button
                              key={item.id}
                              onClick={() =>
                                (!item.locked || item.completed) && onContentSelect(item, globalIndex)
                              }
                              disabled={item.locked && !item.completed}
                              className={cn(
                                "w-full min-h-[55px] rounded-[5px] p-3 text-left relative",
                                item.active
                                  ? "bg-white border-b-[3px] border-[#155BE9]"
                                  : "bg-[#F4F6F8] hover:bg-[#E8EAEC] transition-colors",
                                item.locked && !item.completed && "opacity-60 cursor-not-allowed"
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
                                    {item.duration ? `${item.duration} min` : ""}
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
