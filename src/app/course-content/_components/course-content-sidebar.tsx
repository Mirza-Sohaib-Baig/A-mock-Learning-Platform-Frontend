"use client";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { getAllContentItems } from "@/lib/course-content-utils";
import { cn } from "@/lib/utils";
import { CourseFileType } from "@/types/course-file-type";
import { BookOpen, CheckCircle, ChevronLeft, ChevronRight, Lock, LogOut, PenTool, PlayCircle } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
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
}

export function CourseContentSidebar({
  courseContent,
  onContentSelect,
  activeFileIndex,
}: CourseContentSidebarProps) {
  const router = useRouter();
  const { logout } = useAuth();
  const { courseProgress } = useUnifiedProgress();
  
  // Convert raw manifest to processed modules for display
  const processedModules = useMemo(() => {
    if (!courseContent || !courseContent.modules) return [];
    
    // Get all content items to find the active one
    const allItems = getAllContentItems(courseContent);
    const activeItem = allItems[activeFileIndex];
    
    console.log('Sidebar - Processing modules with activeFileIndex:', activeFileIndex);
    console.log('Sidebar - Active item:', activeItem);
    
    return courseContent.modules.map((module: any, moduleIndex: number) => {
      // Check if this module contains the active lesson
      const hasActiveLesson = activeItem && module.lessons.some((lesson: any) => 
        lesson.slug === activeItem.lesson?.slug
      );
      
      // Check if all lessons in this module are completed
      let moduleCompleted = false;
      if (courseProgress?.lessonProgress && module.lessons.length > 0) {
        const completedLessons = module.lessons.filter((lesson: any) => {
          const lessonProgress = courseProgress.lessonProgress[lesson.slug];
          return lessonProgress && lessonProgress.completionStatus === 'completed';
        });
        moduleCompleted = completedLessons.length === module.lessons.length;
        console.log('Sidebar - Module completion check:', {
          moduleSlug: module.slug,
          totalLessons: module.lessons.length,
          completedLessons: completedLessons.length,
          moduleCompleted
        });
      } else {
        // TEMPORARY: Mock module completion for testing (remove when backend is ready)
        // Mark first module as completed if it has 2+ lessons
        if (moduleIndex === 0 && module.lessons.length >= 2) {
          moduleCompleted = true;
          console.log('Sidebar - TEMPORARY: Mocking completion for module:', module.slug);
        }
      }
      
      // Check if this module is locked (previous module not completed)
      let moduleLocked = false;
      if (moduleIndex > 0) {
        // Check if previous module is completed
        const previousModule = courseContent.modules[moduleIndex - 1];
        let previousModuleCompleted = false;
        
        if (courseProgress?.lessonProgress && previousModule.lessons.length > 0) {
          const previousModuleCompletedLessons = previousModule.lessons.filter((lesson: any) => {
            const lessonProgress = courseProgress.lessonProgress[lesson.slug];
            return lessonProgress && lessonProgress.completionStatus === 'completed';
          });
          previousModuleCompleted = previousModuleCompletedLessons.length === previousModule.lessons.length;
        } else {
          // TEMPORARY: Mock previous module completion for testing
          // First module is not completed, so second module is locked
          if (moduleIndex === 1) {
            previousModuleCompleted = false; // Mock: first module not completed
          }
        }
        
        moduleLocked = !previousModuleCompleted;
        console.log('Sidebar - Module locking check:', {
          moduleSlug: module.slug,
          moduleIndex,
          previousModuleSlug: previousModule.slug,
          previousModuleCompleted,
          moduleLocked
        });
      }
      
      return {
        id: module.slug,
        title: module.title,
        completed: moduleCompleted, // Add completion status to module
        locked: moduleLocked, // Add locking status to module
        lessons: module.lessons.map((lesson: any, lessonIndex: number) => {
          // Check if this lesson contains the active file
          const hasActiveFile = activeItem && lesson.slug === activeItem.lesson?.slug;
          
          // Check if this lesson is locked (previous lesson not completed OR module is locked)
          let isLocked = false;
          
          // First check if the module itself is locked
          if (moduleLocked) {
            isLocked = true;
            console.log('Sidebar - Lesson locked because module is locked:', {
              lessonSlug: lesson.slug,
              moduleSlug: module.slug,
              moduleLocked
            });
          } else if (lessonIndex > 0) {
            // Check if previous lesson is completed
            const previousLesson = module.lessons[lessonIndex - 1];
            let previousLessonCompleted = false;
            
            if (courseProgress?.lessonProgress && previousLesson.slug) {
              const previousLessonProgress = courseProgress.lessonProgress[previousLesson.slug];
              if (previousLessonProgress) {
                previousLessonCompleted = previousLessonProgress.completionStatus === 'completed';
              }
            } else {
              // TEMPORARY: Mock previous lesson completion for testing
              // First lesson is always unlocked, second lesson is locked if first is not completed
              if (lessonIndex === 1) {
                previousLessonCompleted = false; // Mock: first lesson not completed
              }
            }
            
            isLocked = !previousLessonCompleted;
            console.log('Sidebar - Lesson locking check:', {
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
              
              // Check completion status from progress data
              let isCompleted = false;
              if (courseProgress?.lessonProgress && lesson.slug) {
                const lessonProgress = courseProgress.lessonProgress[lesson.slug];
                console.log('Sidebar - Checking completion for lesson:', lesson.slug, 'Progress:', lessonProgress);
                if (lessonProgress) {
                  isCompleted = lessonProgress.completionStatus === 'completed';
                  console.log('Sidebar - Lesson completion status:', lessonProgress.completionStatus, 'isCompleted:', isCompleted);
                }
              } else {
                console.log('Sidebar - No progress data for lesson:', lesson.slug, 'courseProgress:', courseProgress);
                
                // TEMPORARY: Mock completion for testing (remove when backend is ready)
                // Mark first 2 lessons as completed for testing
                const lessonIndex = courseContent.modules.findIndex((m: any) => 
                  m.lessons.some((l: any) => l.slug === lesson.slug)
                );
                const module = courseContent.modules[lessonIndex];
                const lessonIndexInModule = module?.lessons.findIndex((l: any) => l.slug === lesson.slug);
                
                if (lessonIndexInModule !== undefined && lessonIndexInModule < 2) {
                  isCompleted = true;
                  console.log('Sidebar - TEMPORARY: Mocking completion for lesson:', lesson.slug);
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
  }, [courseContent, activeFileIndex, courseProgress]);
  
  const [modules, setModules] = useState<ContentModule[]>(processedModules);

  // Update modules when courseContent changes (e.g., progress updates)
  useEffect(() => {
    console.log('CourseContentSidebar - courseContent changed:', courseContent);
    setModules(processedModules);
  }, [processedModules]);

  // Debug: Log expanded states
  useEffect(() => {
    console.log('CourseContentSidebar - modules state:', modules.map(m => ({
      id: m.id,
      title: m.title,
      expanded: m.expanded,
      lessons: m.lessons.map(l => ({
        id: l.id,
        title: l.title,
        expanded: l.expanded
      }))
    })));
  }, [modules]);

  const toggleModule = (moduleId: string) => {
    setModules((prev) =>
      prev.map((module) =>
        module.id === moduleId
          ? { ...module, expanded: !module.expanded }
          : module
      )
    );
  };

  const toggleLesson = (moduleId: string, lessonId: string) => {
    setModules((prev) =>
      prev.map((module) =>
        module.id === moduleId
          ? {
              ...module,
              lessons: module.lessons.map((lesson) =>
                lesson.id === lessonId
                  ? { ...lesson, expanded: !lesson.expanded }
                  : lesson
              ),
            }
          : module
      )
    );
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
        {modules.map((module) => (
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
                  <CheckCircle className="h-4 w-4 text-green-500 bg-white rounded-full flex-shrink-0" />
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
                {module.lessons.map((lesson) => (
                  <div key={lesson.id}>
                    {/* Lesson Header */}
                    <button
                      onClick={() => {
                        // Allow clicking on completed lessons even if locked
                        const hasCompletedItems = lesson.items.some(item => item.completed);
                        if (!lesson.locked || hasCompletedItems) {
                          toggleLesson(module.id, lesson.id);
                        }
                      }}
                      disabled={lesson.locked && !lesson.items.some(item => item.completed)}
                      className={cn(
                        "w-full h-7 rounded-[5px] flex items-center justify-between px-4 text-xs font-medium",
                        lesson.locked && !lesson.items.some(item => item.completed)
                          ? "bg-[#F0F0F0] text-[#999999] cursor-not-allowed opacity-60"
                          : lesson.id === "lesson-intro"
                          ? "bg-[#232731] text-white"
                          : "bg-[#F4F6F8] text-[#7D7D7D] hover:bg-[#E8EAEC] transition-colors"
                      )}
                    >
                      <div className="flex items-center gap-2">
                        {lesson.locked && !lesson.items.some(item => item.completed) ? (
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
                      </div>
                    </button>

                    {/* Lesson Items */}
                    {lesson.expanded && (
                      <div className="ml-4 space-y-1 mt-1">
                        {lesson.items.map((item, itemIndex) => {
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
                                  <CheckCircle className="h-4 w-4 text-green-500 bg-white rounded-full" />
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
