"use client";

import { useEffect, useState } from "react";
import { mockCourseData } from "../_lib/mock-course-data";
import { useCourseProgress } from "./use-course-progress";

interface ContentItem {
  id: string;
  type: "reading" | "video" | "assignment" | "exam";
  title: string;
  duration: string;
  completed: boolean;
  locked: boolean;
  active: boolean;
  content?: string;
}

interface Lesson {
  id: string;
  title: string;
  items: ContentItem[];
  expanded: boolean;
}

interface Module {
  id: string;
  title: string;
  lessons: Lesson[];
  expanded: boolean;
}

interface CourseData {
  id: string;
  name: string;
  content: Module[];
}

export function useCourseNavigation(courseId: string) {
  const [courseData, setCourseData] = useState<CourseData | null>(null);
  const [currentContent, setCurrentContent] = useState<ContentItem | null>(null);

  const progressStore = useCourseProgress();

  // Subscribe to progress store changes to update course data
  const progress = progressStore.progress;

  useEffect(() => {
    // Simulate API call - in real app this would fetch from API
    const data = mockCourseData[courseId] || mockCourseData["default"];

    // Initialize progress if this is a new course
    const firstContentId = findFirstContentId(data.content);
    if (firstContentId) {
      progressStore.initializeCourse(courseId, firstContentId);

      // Ensure first content is always unlocked
      if (!progressStore.isContentUnlocked(courseId, firstContentId)) {
        progressStore.unlockNextContent(courseId, "", data.content);
      }
    }

    // Apply progress state to course data
    const updatedData = applyProgressToCourseData(data, courseId);
    setCourseData(updatedData);

    // Set current content based on progress
    const currentContentId = progressStore.getCurrentContentId(courseId);
    const currentContentItem = findContentById(updatedData.content, currentContentId || firstContentId);
    if (currentContentItem) {
      setCurrentContent(currentContentItem);
    }
  }, [courseId]);

  // Update course data when progress changes
  useEffect(() => {
    if (courseData) {
      const data = mockCourseData[courseId] || mockCourseData["default"];
      const updatedData = applyProgressToCourseData(data, courseId);
      setCourseData(updatedData);
    }
  }, [progress, courseId]);

  const findFirstContentId = (modules: Module[]): string | null => {
    for (const courseModule of modules) {
      for (const lesson of courseModule.lessons) {
        if (lesson.items.length > 0) {
          return lesson.items[0].id;
        }
      }
    }
    return null;
  };

  const findContentById = (modules: Module[], contentId: string | null): ContentItem | null => {
    if (!contentId) return null;

    for (const courseModule of modules) {
      for (const lesson of courseModule.lessons) {
        for (const item of lesson.items) {
          if (item.id === contentId) {
            return item;
          }
        }
      }
    }
    return null;
  };

  const applyProgressToCourseData = (data: CourseData, courseId: string): CourseData => {
    const currentContentId = progressStore.getCurrentContentId(courseId);

    const updatedContent = data.content.map(courseModule => ({
      ...courseModule,
      lessons: courseModule.lessons.map(lesson => ({
        ...lesson,
        items: lesson.items.map(item => ({
          ...item,
          completed: progressStore.isContentCompleted(courseId, item.id),
          locked: !progressStore.isContentUnlocked(courseId, item.id),
          active: item.id === currentContentId
        }))
      }))
    }));

    return {
      ...data,
      content: updatedContent
    };
  };

  const updateCurrentContent = (content: ContentItem) => {
    if (content.locked) return; // Don't allow navigation to locked content

    setCurrentContent(content);
    progressStore.setCurrentContent(courseId, content.id);

    // Update the active state in the course data
    if (courseData) {
      const updatedContent = courseData.content.map(courseModule => ({
        ...courseModule,
        lessons: courseModule.lessons.map(lesson => ({
          ...lesson,
          items: lesson.items.map(item => ({
            ...item,
            active: item.id === content.id
          }))
        }))
      }));

      setCourseData({
        ...courseData,
        content: updatedContent
      });
    }
  };

  const goToNextContent = () => {
    if (!currentContent || !courseData) {
      console.log("goToNextContent: Missing currentContent or courseData");
      return null;
    }

    console.log("goToNextContent: Current content:", currentContent.id);

    // Mark current content as completed
    progressStore.markAsCompleted(courseId, currentContent.id);

    // Unlock and navigate to next content
    const nextContentId = progressStore.unlockNextContent(courseId, currentContent.id, courseData.content);

    console.log("goToNextContent: Next content ID:", nextContentId);

    if (nextContentId) {
      // Refresh course data with new progress state
      const data = mockCourseData[courseId] || mockCourseData["default"];
      const updatedData = applyProgressToCourseData(data, courseId);
      setCourseData(updatedData);

      const nextContent = findContentById(updatedData.content, nextContentId);
      console.log("goToNextContent: Found next content:", nextContent);
      if (nextContent) {
        updateCurrentContent(nextContent);
        return nextContent;
      }
    }

    return null;
  };

  const canGoToNext = (): boolean => {
    if (!currentContent || !courseData) return false;
    const nextContentId = progressStore.getNextContentId(courseId, currentContent.id, courseData.content);
    return nextContentId !== null;
  };

  const goToPreviousContent = () => {
    if (!currentContent || !courseData) return null;

    // Find all content items in order
    const allItems: ContentItem[] = [];
    for (const courseModule of courseData.content) {
      for (const lesson of courseModule.lessons) {
        allItems.push(...lesson.items);
      }
    }

    const currentIndex = allItems.findIndex(item => item.id === currentContent.id);
    if (currentIndex > 0) {
      const previousContent = allItems[currentIndex - 1];
      updateCurrentContent(previousContent);
      return previousContent;
    }

    return null;
  };

  const canGoToPrevious = (): boolean => {
    if (!currentContent || !courseData) return false;

    // Find all content items in order
    const allItems: ContentItem[] = [];
    for (const courseModule of courseData.content) {
      for (const lesson of courseModule.lessons) {
        allItems.push(...lesson.items);
      }
    }

    const currentIndex = allItems.findIndex(item => item.id === currentContent.id);
    return currentIndex > 0;
  };

  return {
    courseData,
    currentContent,
    setCurrentContent: updateCurrentContent,
    goToNextContent,
    goToPreviousContent,
    canGoToNext: canGoToNext(),
    canGoToPrevious: canGoToPrevious()
  };
}
