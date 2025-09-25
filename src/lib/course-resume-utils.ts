import { UnifiedCourseProgress } from '@/services/unified-progress-api';

export interface ResumePoint {
  lessonSlug: string;
  contentIndex: number;
  reason: 'current_lesson' | 'last_incomplete' | 'first_lesson';
}

/**
 * Find the best resume point for a course based on user progress
 */
export function findCourseResumePoint(
  courseProgress: UnifiedCourseProgress | null,
  allContentItems: any[]
): ResumePoint | null {
  console.log('findCourseResumePoint called with:', {
    courseProgress,
    allContentItemsLength: allContentItems.length,
    lessonProgress: courseProgress?.lessonProgress
  });

  if (!courseProgress || !allContentItems.length) {
    console.log('No course progress or content items, returning null');
    return null;
  }

  // TEMPORARY: Force resume from lesson 2 for testing (remove this later)
  const testResumeIndex = 1; // Second lesson (index 1)
  if (allContentItems[testResumeIndex]) {
    console.log('TEMPORARY: Force resuming from lesson 2 for testing');
    return {
      lessonSlug: allContentItems[testResumeIndex].lesson?.slug || '',
      contentIndex: testResumeIndex,
      reason: 'current_lesson'
    };
  }

  // Strategy 1: Resume from current lesson if available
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

  // Strategy 2: Find the last incomplete lesson
  const lessonProgress = courseProgress.lessonProgress || {};
  let lastIncompleteIndex = -1;
  let lastIncompleteSlug = '';

  // Sort lessons by their order in the course
  for (let i = 0; i < allContentItems.length; i++) {
    const item = allContentItems[i];
    const lessonSlug = item.lesson?.slug;
    
    if (lessonSlug && lessonProgress[lessonSlug]) {
      const progress = lessonProgress[lessonSlug];
      
      // If lesson is not completed, this could be our resume point
      if (progress.completionStatus !== 'completed') {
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
