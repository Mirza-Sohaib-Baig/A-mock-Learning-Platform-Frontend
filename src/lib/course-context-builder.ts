/**
 * Course Context Builder
 * 
 * This utility builds a comprehensive context string from course manifest data
 * to help AI understand the existing course structure and content.
 */

export interface CourseContext {
  courseTitle: string;
  courseDescription?: string;
  modules: Array<{
    title: string;
    description?: string;
    lessons: Array<{
      title: string;
      description?: string;
      files: Array<{
        title: string;
        type: string;
        content?: string;
      }>;
    }>;
  }>;
}

/**
 * Builds a comprehensive context string from course manifest data
 * @param course - Course object with manifest data
 * @returns Formatted context string for AI
 */
export function buildCourseContext(course: any): string {
  if (!course?.manifest) {
    return "No course content available.";
  }

  const { title, modules } = course.manifest;
  const courseDescription = course.description || "No description available";

  let context = `COURSE: ${title}\n`;
  context += `DESCRIPTION: ${courseDescription}\n\n`;

  if (!modules || modules.length === 0) {
    context += "This course has no modules or lessons yet.\n";
    return context;
  }

  context += "COURSE STRUCTURE:\n";
  context += "================\n\n";

  modules.forEach((module: any, moduleIndex: number) => {
    context += `MODULE ${moduleIndex + 1}: ${module.title}\n`;
    if (module.description) {
      context += `Description: ${module.description}\n`;
    }
    context += "\n";

    if (module.lessons && module.lessons.length > 0) {
      context += "Lessons:\n";
      module.lessons.forEach((lesson: any, lessonIndex: number) => {
        context += `  ${lessonIndex + 1}. ${lesson.title}\n`;
        if (lesson.description) {
          context += `     Description: ${lesson.description}\n`;
        }

        if (lesson.files && lesson.files.length > 0) {
          context += "     Content Files:\n";
          lesson.files.forEach((file: any, fileIndex: number) => {
            context += `       - ${file.title} (${file.type})\n`;
            if (file.defaultContent) {
              // Truncate content to avoid overwhelming the AI
              const truncatedContent = file.defaultContent.length > 200 
                ? file.defaultContent.substring(0, 200) + "..."
                : file.defaultContent;
              context += `         Content: ${truncatedContent}\n`;
            }
          });
        }
        context += "\n";
      });
    } else {
      context += "  No lessons in this module.\n\n";
    }
  });

  return context;
}

/**
 * Builds a focused context for a specific lesson
 * @param course - Course object with manifest data
 * @param moduleIndex - Index of the module
 * @param lessonIndex - Index of the lesson
 * @returns Formatted context string for the specific lesson
 */
export function buildLessonContext(
  course: any, 
  moduleIndex: number, 
  lessonIndex: number
): string {
  if (!course?.manifest?.modules?.[moduleIndex]?.lessons?.[lessonIndex]) {
    return "Lesson not found.";
  }

  const module = course.manifest.modules[moduleIndex];
  const lesson = module.lessons[lessonIndex];

  let context = `COURSE: ${course.manifest.title}\n`;
  context += `MODULE: ${module.title}\n`;
  context += `LESSON: ${lesson.title}\n\n`;

  if (lesson.description) {
    context += `LESSON DESCRIPTION: ${lesson.description}\n\n`;
  }

  if (lesson.files && lesson.files.length > 0) {
    context += "LESSON CONTENT:\n";
    lesson.files.forEach((file: any, fileIndex: number) => {
      context += `${fileIndex + 1}. ${file.title} (${file.type})\n`;
      if (file.defaultContent) {
        context += `   Content: ${file.defaultContent}\n`;
      }
    });
  } else {
    context += "This lesson has no content files yet.\n";
  }

  return context;
}

/**
 * Builds a summary context for quick AI understanding
 * @param course - Course object with manifest data
 * @returns Brief summary context
 */
export function buildCourseSummary(course: any): string {
  if (!course?.manifest) {
    return "No course data available.";
  }

  const { title, modules } = course.manifest;
  const moduleCount = modules?.length || 0;
  const lessonCount = modules?.reduce((total: number, module: any) => 
    total + (module.lessons?.length || 0), 0) || 0;

  return `Course: ${title} | Modules: ${moduleCount} | Lessons: ${lessonCount}`;
}
