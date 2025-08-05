"use client";

import { useState, useEffect } from "react";
import { mockCourseData } from "../_lib/mock-course-data";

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

  useEffect(() => {
    // Simulate API call - in real app this would fetch from API
    const data = mockCourseData[courseId] || mockCourseData["default"];
    setCourseData(data);
    
    // Set the first active content item as current
    const firstActiveContent = findFirstActiveContent(data.content);
    if (firstActiveContent) {
      setCurrentContent(firstActiveContent);
    }
  }, [courseId]);

  const findFirstActiveContent = (modules: Module[]): ContentItem | null => {
    for (const module of modules) {
      for (const lesson of module.lessons) {
        for (const item of lesson.items) {
          if (item.active) {
            return item;
          }
        }
      }
    }
    return null;
  };

  const updateCurrentContent = (content: ContentItem) => {
    setCurrentContent(content);
    
    // Update the active state in the course data
    if (courseData) {
      const updatedContent = courseData.content.map(module => ({
        ...module,
        lessons: module.lessons.map(lesson => ({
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

  return {
    courseData,
    currentContent,
    setCurrentContent: updateCurrentContent
  };
}
