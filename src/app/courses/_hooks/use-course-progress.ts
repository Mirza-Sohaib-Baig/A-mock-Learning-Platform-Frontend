"use client";

import { create } from "zustand";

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

interface CourseProgress {
  [courseId: string]: {
    currentContentId: string;
    completedItems: string[];
    unlockedItems: string[];
  };
}

interface CourseProgressStore {
  progress: CourseProgress;
  setCurrentContent: (courseId: string, contentId: string) => void;
  markAsCompleted: (courseId: string, contentId: string) => void;
  unlockNextContent: (courseId: string, contentId: string, allContent: Module[]) => string | null;
  isContentUnlocked: (courseId: string, contentId: string) => boolean;
  isContentCompleted: (courseId: string, contentId: string) => boolean;
  getCurrentContentId: (courseId: string) => string | null;
  getNextContentId: (courseId: string, currentContentId: string, allContent: Module[]) => string | null;
  initializeCourse: (courseId: string, firstContentId: string) => void;
}

// Helper functions for localStorage
const getStoredProgress = (): CourseProgress => {
  if (typeof window === 'undefined') return {};
  try {
    const stored = localStorage.getItem('course-progress');
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

const saveProgress = (progress: CourseProgress) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem('course-progress', JSON.stringify(progress));
  } catch {
    // Ignore storage errors
  }
};

export const useCourseProgress = create<CourseProgressStore>((set, get) => ({
  progress: getStoredProgress(),

  setCurrentContent: (courseId, contentId) =>
    set((state) => {
      const newProgress = {
        ...state.progress,
        [courseId]: {
          ...state.progress[courseId],
          currentContentId: contentId,
        },
      };
      saveProgress(newProgress);
      return { progress: newProgress };
    }),

  markAsCompleted: (courseId, contentId) =>
    set((state) => {
      const courseProgress = state.progress[courseId] || {
        currentContentId: contentId,
        completedItems: [],
        unlockedItems: [contentId],
      };

      const newProgress = {
        ...state.progress,
        [courseId]: {
          ...courseProgress,
          completedItems: Array.from(
            new Set([...courseProgress.completedItems, contentId])
          ),
        },
      };
      saveProgress(newProgress);
      return { progress: newProgress };
    }),

  unlockNextContent: (courseId, currentContentId, allContent) => {
    const nextContentId = get().getNextContentId(courseId, currentContentId, allContent);

    if (nextContentId) {
      set((state) => {
        const courseProgress = state.progress[courseId] || {
          currentContentId: currentContentId,
          completedItems: [],
          unlockedItems: [currentContentId],
        };

        const newProgress = {
          ...state.progress,
          [courseId]: {
            ...courseProgress,
            unlockedItems: Array.from(
              new Set([...courseProgress.unlockedItems, nextContentId])
            ),
          },
        };
        saveProgress(newProgress);
        return { progress: newProgress };
      });
    }

    return nextContentId;
  },

  isContentUnlocked: (courseId, contentId) => {
    const courseProgress = get().progress[courseId];
    if (!courseProgress) return false;
    return courseProgress.unlockedItems.includes(contentId);
  },

  isContentCompleted: (courseId, contentId) => {
    const courseProgress = get().progress[courseId];
    if (!courseProgress) return false;
    return courseProgress.completedItems.includes(contentId);
  },

  getCurrentContentId: (courseId) => {
    const courseProgress = get().progress[courseId];
    return courseProgress?.currentContentId || null;
  },

  getNextContentId: (courseId, currentContentId, allContent) => {
    // Find all content items in order
    const allItems: ContentItem[] = [];

    for (const courseModule of allContent) {
      for (const lesson of courseModule.lessons) {
        allItems.push(...lesson.items);
      }
    }

    const currentIndex = allItems.findIndex(item => item.id === currentContentId);
    if (currentIndex === -1 || currentIndex === allItems.length - 1) {
      return null; // No next item
    }

    return allItems[currentIndex + 1].id;
  },

  initializeCourse: (courseId, firstContentId) =>
    set((state) => {
      const newProgress = {
        ...state.progress,
        [courseId]: state.progress[courseId] || {
          currentContentId: firstContentId,
          completedItems: [],
          unlockedItems: [firstContentId],
        },
      };
      saveProgress(newProgress);
      return { progress: newProgress };
    }),
}));
