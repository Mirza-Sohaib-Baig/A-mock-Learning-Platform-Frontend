import { UnifiedCourseProgress } from '@/services/unified-progress-api';

export interface ResumePoint {
  lessonSlug: string;
  contentIndex: number;
  reason: 'most_recently_completed' | 'current_lesson' | 'last_incomplete' | 'first_lesson';
}

/**
 * Find the best resume point for a course based on user progress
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

  // Show notification if resuming from current lesson or last incomplete
  return resumePoint.reason === 'current_lesson' || resumePoint.reason === 'last_incomplete';
}
