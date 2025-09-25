"use client";

import { Header, HeaderTitle } from "@/components/header";
import { useCourseContentState } from "@/hooks/use-course-content-state";
import { getAllContentItems } from "@/lib/course-content-utils";
import { CourseDetailService } from "@/services/course-detail-service";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import React, { useEffect, useMemo } from "react";
import { FocusModeProvider, useFocusMode } from "../_contexts/focus-mode-context";
import { UnifiedProgressProvider, useUnifiedProgress } from "../_contexts/unified-progress-context";
import { ContentItem, CourseContentSidebar } from "./course-content-sidebar";

// Inner component that can use unified progress context
function CourseContentPageContentInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isFocusMode } = useFocusMode();
  const { courseProgress } = useUnifiedProgress();
  const { courseId } = useParams();
  const { setCourseContent, setCourseId, setActiveFileIndex, setActiveFile, activeFileIndex } =
    useCourseContentState();
  const [fileIndex, setFileIndex] = useQueryState("file");

  const { data: courseData, isSuccess, isLoading, error } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => CourseDetailService.getCourse(courseId as string),
    enabled: !!courseId, // Only run query if courseId exists
  });

  console.log('Course data loading state:', { courseId, isLoading, isSuccess, error, courseData });

  useEffect(() => {
    if (isSuccess) {
      console.log("courseData", courseData);
      console.log("Setting courseId from API response:", courseData.data.courseId);
      console.log("CourseId from URL params:", courseId);
      setCourseContent(courseData.data.manifest);
      setCourseId(courseData.data.courseId);
    }
  }, [isSuccess, courseData, setCourseContent, setCourseId, courseId]);

  // Update URL when activeFileIndex changes
  useEffect(() => {
    if (activeFileIndex !== undefined && activeFileIndex !== Number(fileIndex)) {
      setFileIndex(activeFileIndex.toString());
    }
  }, [activeFileIndex, fileIndex, setFileIndex]);

  // Handle file=-1 case - set to first file
  useEffect(() => {
    if (fileIndex === '-1' && courseData && courseData.data.manifest) {
      const allItems = getAllContentItems(courseData.data.manifest);
      if (allItems.length > 0) {
        console.log('Setting first file as default due to file=-1');
        setFileIndex('0');
        setActiveFileIndex(0);
        const firstItem = allItems[0];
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
      }
    }
  }, [fileIndex, courseData, setFileIndex, setActiveFileIndex, setActiveFile]);

  const courseContent = useMemo(() => {
    if (!courseData) return [];
    
    // Use the utility function to get all content items
    const allItems = getAllContentItems(courseData.data.manifest);
    
    // Find which lesson contains the currently active content
    let activeLessonId: string | null = null;
    let activeModuleId: string | null = null;
    
    if (fileIndex !== null && allItems.length > 0) {
      const currentIndex = Number(fileIndex);
      if (currentIndex >= 0 && currentIndex < allItems.length) {
        const activeItem = allItems[currentIndex];
        if (activeItem.lesson) {
          activeLessonId = activeItem.lesson.slug;
          // Find the module that contains this lesson
          const courseModule = courseData.data.manifest.modules.find(m => 
            m.lessons.some(l => l.slug === activeLessonId)
          );
          if (courseModule) {
            activeModuleId = courseModule.slug;
          }
        }
      }
    }
    
    console.log('Active lesson ID:', activeLessonId);
    console.log('Active module ID:', activeModuleId);
    console.log('Current fileIndex:', fileIndex);
    console.log('All items:', allItems.map((item, index) => ({ index, id: item.id, title: item.title })));
    
    return courseData.data.manifest.modules.map((module, moduleIndex) => ({
      id: module.slug,
      title: module.title,
      lessons: module.lessons.map((lesson, lessonIndex) => ({
        id: lesson.slug,
        title: lesson.title,
        items: lesson.files.map((file, itemIndex) => {
          // Find the global index of this file in allItems
          const globalIndex = allItems.findIndex(item => 
            item.id === file.path && item.lesson?.slug === lesson.slug
          );
          
          const isActive = globalIndex === Number(fileIndex);
          
          // Check completion status from progress data
          let isCompleted = false;
          if (courseProgress?.lessonProgress && lesson.slug) {
            const lessonProgress = courseProgress.lessonProgress[lesson.slug];
            if (lessonProgress) {
              isCompleted = lessonProgress.completionStatus === 'completed';
            }
          }
          
          console.log(`File ${file.title} (${file.path}) - Global index: ${globalIndex}, fileIndex: ${fileIndex}, isActive: ${isActive}, completed: ${isCompleted}`);
          
          return {
            id: file.path,
            title: file.title,
            type: file.type,
            duration: file.meta?.duration_sec?.toString(),
            completed: isCompleted,
            locked: false,
            active: isActive,
            file: file, // Pass the file reference
            lesson: lesson // Pass the lesson reference
          };
        }),
        expanded: lesson.slug === activeLessonId || lessonIndex === 0, // Expand active lesson or first lesson
      })),
      expanded: module.slug === activeModuleId || moduleIndex === 0, // Expand active module or first module
    }));
  }, [courseData, fileIndex, courseProgress]);

  const onContentSelect = (content: ContentItem, index: number) => {
    console.log("onContentSelect called with:", { content, index });
    console.log("Content structure:", JSON.stringify(content, null, 2));
    setFileIndex(index.toString());
    setActiveFileIndex(index);
    setActiveFile(content);
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {!isFocusMode && (
        <CourseContentSidebar
          courseContent={courseData?.data?.manifest || null}
          onContentSelect={onContentSelect}
          activeFileIndex={Number(fileIndex) || 0}
        />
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
}: {
  children: React.ReactNode;
}) {
  const { courseId } = useParams();
  
  return (
    <FocusModeProvider>
      <UnifiedProgressProvider courseId={courseId as string}>
        <CourseContentPageContentInner>{children}</CourseContentPageContentInner>
      </UnifiedProgressProvider>
    </FocusModeProvider>
  );
}
