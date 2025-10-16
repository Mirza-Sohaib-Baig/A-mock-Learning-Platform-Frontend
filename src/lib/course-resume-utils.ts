import { UnifiedCourseProgress } from '@/services/unified-progress-api';

export interface ResumePoint {
  lessonSlug: string;
  contentIndex: number;
  reason: 'most_recently_completed' | 'current_lesson' | 'last_incomplete' | 'first_lesson' | 'next_incomplete_lesson' | 'current_lesson_all_completed' | 'all_completed_start_over';
}

/**
 * Find the best resume point for a course based on user progress
 * This is the legacy function - use findNextLessonToComplete for smart resume
 */
export function findCourseResumePoint(
  courseProgress: UnifiedCourseProgress | null,
  allContentItems: any[],
  detailedProgress?: any
): ResumePoint | null {
  console.log('findCourseResumePoint called with:', {
    courseProgress,
    allContentItemsLength: allContentItems.length,
    lessonProgress: courseProgress?.lessonProgress,
    hasDetailedProgress: !!detailedProgress
  });

  if (!courseProgress || !allContentItems.length) {
    console.log('No course progress or content items, returning null');
    return null;
  }

  // Strategy 1: Use detailed progress data (unifiedLessons) instead of summary data
  // The summary data (lessonProgress) is empty, but detailed progress has the correct data
  let completedLessons: string[] = [];
  
  // Try to get completed lessons from detailed progress first
  if (detailedProgress?.unifiedLessons) {
    completedLessons = detailedProgress.unifiedLessons
      .filter((lesson: any) => lesson.completionStatus === 'completed')
      .map((lesson: any) => lesson.lessonSlug);
    console.log('🔍 RESUME FUNCTION - Using detailed progress, completed lessons:', completedLessons);
  } else if (courseProgress.lessonProgress && Object.keys(courseProgress.lessonProgress).length > 0) {
    // Fallback to summary data if detailed progress not available
    completedLessons = Object.entries(courseProgress.lessonProgress)
      .filter(([_, progress]) => progress.completionStatus === 'completed')
      .map(([slug, _]) => slug);
    console.log('🔍 RESUME FUNCTION - Using summary progress, completed lessons:', completedLessons);
  }

  // If no completed lessons found, start from the very first lesson
  if (completedLessons.length === 0) {
    console.log('🔍 RESUME FUNCTION - No completed lessons found, starting from first lesson');
    
    // Find the first lesson in the first module
    const firstItem = allContentItems[0];
    if (firstItem) {
      console.log('Resume: Starting from first lesson (no progress)', {
        lessonSlug: firstItem.lesson?.slug,
        index: 0,
        reason: 'first_lesson'
      });
      
      return {
        lessonSlug: firstItem.lesson?.slug || '',
        contentIndex: 0,
        reason: 'first_lesson'
      };
    }
  }

  if (completedLessons.length > 0) {
    // Sort by module and lesson order
    const sortedCompletedLessons = completedLessons.sort((slugA, slugB) => {
      const parseLessonSlug = (slug: string) => {
        const match = slug.match(/lesson-(\d+)-(\d+)/);
        if (match) {
          return { module: parseInt(match[1]), lesson: parseInt(match[2]) };
        }
        return { module: 0, lesson: 0 };
      };
      
      const lessonA = parseLessonSlug(slugA);
      const lessonB = parseLessonSlug(slugB);
      
      if (lessonA.module !== lessonB.module) {
        return lessonA.module - lessonB.module;
      }
      return lessonA.lesson - lessonB.lesson;
    });

    console.log('🔍 RESUME FUNCTION - Completed lessons sorted:', sortedCompletedLessons);
    
    const lastCompletedSlug = sortedCompletedLessons[sortedCompletedLessons.length - 1];
    
    // Find the FIRST file within the last completed lesson
    const completedLessonIndex = allContentItems.findIndex(
      item => item.lesson?.slug === lastCompletedSlug
    );
    
    if (completedLessonIndex !== -1) {
      console.log('Resume: Found last completed lesson', {
        lessonSlug: lastCompletedSlug,
        index: completedLessonIndex,
        reason: 'last_completed_lesson'
      });
      
      return {
        lessonSlug: lastCompletedSlug,
        contentIndex: completedLessonIndex,
        reason: 'most_recently_completed'
      };
    }
  }

  // Strategy 2: Resume from current lesson if available
  if (courseProgress.currentLessonSlug) {
    const currentLessonIndex = allContentItems.findIndex(
      item => item.lesson?.slug === courseProgress.currentLessonSlug
    );
    
    if (currentLessonIndex !== -1) {
      console.log('Resume: Found current lesson', {
        lessonSlug: courseProgress.currentLessonSlug,
        index: currentLessonIndex,
        reason: 'current_lesson'
      });
      
      return {
        lessonSlug: courseProgress.currentLessonSlug,
        contentIndex: currentLessonIndex,
        reason: 'current_lesson'
      };
    }
  }

  // Strategy 3: Find the last incomplete lesson
  let lastIncompleteIndex = -1;
  let lastIncompleteSlug = '';

  // Sort lessons by their order in the course
  for (let i = 0; i < allContentItems.length; i++) {
    const item = allContentItems[i];
    const lessonSlug = item.lesson?.slug;
    
    if (lessonSlug) {
      // Check completion status from detailed progress or summary
      let isCompleted = false;
      
      if (detailedProgress?.unifiedLessons) {
        const lessonProgress = detailedProgress.unifiedLessons.find((l: any) => l.lessonSlug === lessonSlug);
        isCompleted = lessonProgress?.completionStatus === 'completed';
      } else if (courseProgress.lessonProgress?.[lessonSlug]) {
        isCompleted = courseProgress.lessonProgress[lessonSlug].completionStatus === 'completed';
      }
      
      // If lesson is not completed, this could be our resume point
      if (!isCompleted) {
        lastIncompleteIndex = i;
        lastIncompleteSlug = lessonSlug;
      }
    }
  }

  if (lastIncompleteIndex !== -1) {
    console.log('Resume: Found last incomplete lesson', {
      lessonSlug: lastIncompleteSlug,
      index: lastIncompleteIndex,
      reason: 'last_incomplete'
    });
    
    return {
      lessonSlug: lastIncompleteSlug,
      contentIndex: lastIncompleteIndex,
      reason: 'last_incomplete'
    };
  }

  // Strategy 3: If all lessons are completed, start from first lesson
  console.log('Resume: All lessons completed, starting from first lesson', {
    reason: 'first_lesson'
  });
  
  return {
    lessonSlug: allContentItems[0]?.lesson?.slug || '',
    contentIndex: 0,
    reason: 'first_lesson'
  };
}

/**
 * Find the next lesson the user should complete based on their progress
 * This is the smart resume function that ensures users continue from where they left off
 */
export function findNextLessonToComplete(
  courseProgress: UnifiedCourseProgress | null,
  allContentItems: any[],
  detailedProgress?: any,
  callId?: string,
  hierarchicalProgress?: any
): ResumePoint | null {
  const internalCallId = callId || Math.random().toString(36).substr(2, 9);
  console.log(`🎯 [${internalCallId}] findNextLessonToComplete called with:`, {
    courseProgress,
    allContentItemsLength: allContentItems.length,
    lessonProgress: courseProgress?.lessonProgress,
    hasDetailedProgress: !!detailedProgress,
    detailedProgressKeys: detailedProgress ? Object.keys(detailedProgress) : [],
    unifiedLessons: detailedProgress?.unifiedLessons?.length || 0,
    hasHierarchicalProgress: !!hierarchicalProgress,
    hierarchicalModules: hierarchicalProgress?.modules?.length || 0
  });

  if (!allContentItems.length) {
    console.log(`[${internalCallId}] No content items available, returning null`);
    return null;
  }

  // Debug: Log all content items to understand the structure
  console.log(`🎯 [${internalCallId}] SMART RESUME - All content items:`, allContentItems.map((item, index) => ({
    index,
    id: item.id,
    title: item.title,
    lessonSlug: item.lesson?.slug,
    type: item.type
  })));

  // Get completed lessons from progress data
  let completedLessons: string[] = [];
  
  // Priority 1: Use hierarchical progress data (most reliable)
  if (hierarchicalProgress?.modules) {
    console.log(`🎯 [${internalCallId}] SMART RESUME - Using hierarchical progress data`);
    hierarchicalProgress.modules.forEach((module: any) => {
      if (module.lessons) {
        module.lessons.forEach((lesson: any) => {
          if (lesson.completionStatus === 'completed') {
            completedLessons.push(lesson.lessonSlug);
          }
        });
      }
    });
    console.log(`🎯 [${internalCallId}] SMART RESUME - Hierarchical progress completed lessons:`, completedLessons);
  }
  // Priority 2: Use detailed progress data
  else if (detailedProgress?.unifiedLessons) {
    console.log(`🎯 [${internalCallId}] SMART RESUME - Detailed progress unifiedLessons:`, detailedProgress.unifiedLessons);
    completedLessons = detailedProgress.unifiedLessons
      .filter((lesson: any) => lesson.completionStatus === 'completed')
      .map((lesson: any) => lesson.lessonSlug);
    console.log(`🎯 [${internalCallId}] SMART RESUME - Using detailed progress, completed lessons:`, completedLessons);
  } 
  // Priority 3: Use course progress summary data
  else if (courseProgress?.lessonProgress && Object.keys(courseProgress.lessonProgress).length > 0) {
    console.log(`🎯 [${internalCallId}] SMART RESUME - Course progress lessonProgress:`, courseProgress.lessonProgress);
    completedLessons = Object.entries(courseProgress.lessonProgress)
      .filter(([_, progress]) => progress.completionStatus === 'completed')
      .map(([slug, _]) => slug);
    console.log(`🎯 [${internalCallId}] SMART RESUME - Using summary progress, completed lessons:`, completedLessons);
  }

  // Create a map of lesson completion status for quick lookup
  const lessonCompletionMap = new Map<string, boolean>();
  
  // First, initialize all lessons from content items as not completed
  allContentItems.forEach((item) => {
    if (item.lesson?.slug) {
      lessonCompletionMap.set(item.lesson.slug, false);
    }
  });
  
  // Priority 1: Use hierarchical progress data
  if (hierarchicalProgress?.modules) {
    console.log(`🎯 [${internalCallId}] SMART RESUME - Populating lessonCompletionMap from hierarchical progress:`, hierarchicalProgress.modules.map((module: any) => ({
      moduleSlug: module.moduleSlug,
      lessons: module.lessons?.map((lesson: any) => ({
        lessonSlug: lesson.lessonSlug,
        completionStatus: lesson.completionStatus,
        isCompleted: lesson.completionStatus === 'completed'
      }))
    })));
    
    hierarchicalProgress.modules.forEach((module: any) => {
      if (module.lessons) {
        module.lessons.forEach((lesson: any) => {
          const isCompleted = lesson.completionStatus === 'completed';
          console.log(`🎯 [${internalCallId}] SMART RESUME - Setting lesson completion:`, {
            lessonSlug: lesson.lessonSlug,
            completionStatus: lesson.completionStatus,
            isCompleted
          });
          lessonCompletionMap.set(lesson.lessonSlug, isCompleted);
        });
      }
    });
  }
  // Priority 2: Use detailed progress data
  else if (detailedProgress?.unifiedLessons) {
    detailedProgress.unifiedLessons.forEach((lesson: any) => {
      lessonCompletionMap.set(lesson.lessonSlug, lesson.completionStatus === 'completed');
    });
  } 
  // Priority 3: Use course progress summary data
  else if (courseProgress?.lessonProgress) {
    Object.entries(courseProgress.lessonProgress).forEach(([slug, progress]) => {
      lessonCompletionMap.set(slug, progress.completionStatus === 'completed');
    });
  }

  console.log(`🎯 [${internalCallId}] SMART RESUME - Lesson completion map:`, Object.fromEntries(lessonCompletionMap));

  // Strategy 1: Find the first incomplete lesson in course order
  for (let i = 0; i < allContentItems.length; i++) {
    const item = allContentItems[i];
    const lessonSlug = item.lesson?.slug;
    
    if (lessonSlug) {
      const isCompleted = lessonCompletionMap.get(lessonSlug) ?? false;
      
      console.log(`🎯 [${internalCallId}] SMART RESUME - Checking lesson:`, {
        index: i,
        lessonSlug,
        title: item.title,
        isCompleted,
        mapValue: lessonCompletionMap.get(lessonSlug),
        completionStatus: detailedProgress?.unifiedLessons?.find((l: any) => l.lessonSlug === lessonSlug)?.completionStatus
      });
      
      if (!isCompleted) {
        console.log(`🎯 [${internalCallId}] SMART RESUME - Found first incomplete lesson:`, {
          lessonSlug,
          index: i,
          title: item.title,
          reason: 'next_incomplete_lesson'
        });
        
        return {
          lessonSlug,
          contentIndex: i,
          reason: 'next_incomplete_lesson'
        };
      }
    }
  }

  // Strategy 2: If all lessons are completed, check if user is in the middle of a lesson
  if (courseProgress?.currentLessonSlug) {
    const currentLessonIndex = allContentItems.findIndex(
      item => item.lesson?.slug === courseProgress.currentLessonSlug
    );
    
    if (currentLessonIndex !== -1) {
      console.log(`🎯 [${internalCallId}] SMART RESUME - All lessons completed, resuming from current lesson:`, {
        lessonSlug: courseProgress.currentLessonSlug,
        index: currentLessonIndex,
        reason: 'current_lesson_all_completed'
      });
      
      return {
        lessonSlug: courseProgress.currentLessonSlug,
        contentIndex: currentLessonIndex,
        reason: 'current_lesson_all_completed'
      };
    }
  }

  // Strategy 3: If all lessons are completed and no current lesson, start from first lesson
  console.log(`🎯 [${internalCallId}] SMART RESUME - All lessons completed, starting from first lesson:`, {
    reason: 'all_completed_start_over'
  });
  
  return {
    lessonSlug: allContentItems[0]?.lesson?.slug || '',
    contentIndex: 0,
    reason: 'all_completed_start_over'
  };
}

/**
 * Get resume message for user
 */
export function getResumeMessage(resumePoint: ResumePoint | null): string {
  if (!resumePoint) {
    return 'Starting course from the beginning';
  }

  switch (resumePoint.reason) {
    case 'most_recently_completed':
      return `Resuming from your most recently completed lesson`;
    case 'current_lesson':
      return `Resuming from where you left off`;
    case 'last_incomplete':
      return `Continuing from your last incomplete lesson`;
    case 'first_lesson':
      return `Starting course from the beginning`;
    case 'next_incomplete_lesson':
      return `Continuing with your next lesson to complete`;
    case 'current_lesson_all_completed':
      return `All lessons completed! Resuming from current position`;
    case 'all_completed_start_over':
      return `All lessons completed! Starting from the beginning`;
    default:
      return 'Starting course';
  }
}

/**
 * Check if user should see resume notification
 */
export function shouldShowResumeNotification(
  courseProgress: UnifiedCourseProgress | null,
  resumePoint: ResumePoint | null
): boolean {
  if (!courseProgress || !resumePoint) {
    return false;
  }

  // Show notification for smart resume reasons
  return resumePoint.reason === 'next_incomplete_lesson' || 
         resumePoint.reason === 'current_lesson' || 
         resumePoint.reason === 'last_incomplete' ||
         resumePoint.reason === 'current_lesson_all_completed';
}
