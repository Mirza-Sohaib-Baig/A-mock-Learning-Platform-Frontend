/**
 * Utility functions for handling course content file selection
 * Prioritizes lecture files over reading files and provides fallback mechanisms
 */

export interface DisplayFile {
  type: "lecture" | "reading" | "fallback";
  path?: string;
  url?: string;
  title: string;
  content?: string;
  defaultContent?: string;
}

/**
 * Gets the best available file for display from a lesson
 * Prioritizes lecture files (actual content) over reading files (draft placeholders)
 *
 * @param lesson - Lesson object containing files array
 * @returns DisplayFile object with the best available content
 */
export function getDisplayFile(lesson: any): DisplayFile | null {
  if (!lesson || !lesson.files || lesson.files.length === 0) {
    console.warn("No files found in lesson:", lesson);
    return null;
  }

  console.log(
    "Available files in lesson:",
    lesson.files.map((f: any) => ({
      type: f.type,
      path: f.path,
      title: f.title,
    }))
  );

  // First try to get lecture file (actual content)
  const lectureFile = lesson.files.find((file: any) => file.type === "lecture");
  if (lectureFile) {
    console.log("Found lecture file:", lectureFile);
    return {
      type: "lecture",
      path: lectureFile.path,
      url: lectureFile.url,
      title: lectureFile.title,
    };
  }

  // Fallback to reading file (draft content)
  const readingFile = lesson.files.find((file: any) => file.type === "reading");
  if (readingFile) {
    console.log("Found reading file (fallback):", readingFile);
    return {
      type: "reading",
      path: readingFile.path,
      title: readingFile.title,
      defaultContent: readingFile.defaultContent,
    };
  }

  // Last resort: use any available file
  const anyFile = lesson.files[0];
  if (anyFile) {
    console.log("Using fallback file:", anyFile);
    return {
      type: "fallback",
      path: anyFile.path,
      url: anyFile.url,
      title: anyFile.title,
      defaultContent: anyFile.defaultContent,
    };
  }

  console.warn("No suitable file found in lesson");
  return null;
}

/**
 * Loads lesson content using the best available file
 *
 * @param courseId - Course ID
 * @param lesson - Lesson object
 * @param getFileFunction - Function to fetch file content from API
 * @returns Promise with the content
 */
export async function loadLessonContent(
  courseId: string,
  lesson: any,
  getFileFunction: (courseId: string, path: string) => Promise<any>
): Promise<string> {
  const displayFile = getDisplayFile(lesson);

  if (!displayFile) {
    throw new Error("No content available for this lesson");
  }

  if (displayFile.type === "lecture" && displayFile.path) {
    try {
      // Use the API endpoint with lecture file path
      const response = await getFileFunction(courseId, displayFile.path);

      if (response.code === 200 && response.data) {
        return response.data.content;
      } else {
        throw new Error("Failed to load lecture content from API");
      }
    } catch (error) {
      console.error("Error loading lecture content:", error);

      // If lecture file fails, try reading file as fallback
      const readingFile = lesson.files.find(
        (file: any) => file.type === "reading"
      );
      if (readingFile && readingFile.defaultContent) {
        return readingFile.defaultContent;
      }

      throw error;
    }
  } else if (displayFile.type === "reading" && displayFile.defaultContent) {
    // Return the draft content directly
    return displayFile.defaultContent;
  } else if (displayFile.type === "fallback" && displayFile.path) {
    // Try to load any available file
    try {
      const response = await getFileFunction(courseId, displayFile.path);

      if (response.code === 200 && response.data) {
        return response.data.content;
      } else {
        throw new Error("Failed to load fallback content");
      }
    } catch (error) {
      console.error("Error loading fallback content:", error);

      // Return default content if available
      if (displayFile.defaultContent) {
        return displayFile.defaultContent;
      }

      throw error;
    }
  }

  throw new Error("No content available for this lesson");
}

/**
 * Gets the correct file path for API calls
 * Prioritizes lecture files over reading files
 *
 * @param lesson - Lesson object
 * @returns File path for API calls or null if no suitable file found
 */
export function getApiFilePath(lesson: any): string | null {
  const displayFile = getDisplayFile(lesson);

  if (displayFile && displayFile.path) {
    return displayFile.path;
  }

  return null;
}

/**
 * Checks if a file is a draft placeholder (reading file)
 *
 * @param file - File object
 * @returns True if file is a draft placeholder
 */
export function isDraftPlaceholder(file: any): boolean {
  return (
    file.type === "reading" &&
    (file.path?.startsWith("content-") || // Old format compatibility
      file.path?.endsWith(".html") || // New format for reading files
      file.path?.includes("draft") ||
      !file.url)
  );
}

/**
 * Gets all content items from course with ALL files included
 *
 * @param courseContent - Course content manifest
 * @returns Array of content items with all files from each lesson
 */
export function getAllContentItems(courseContent: any): any[] {
  console.log("🔍 getAllContentItems - Input:", {
    hasCourseContent: !!courseContent,
    courseContentType: typeof courseContent,
    courseContentKeys: courseContent ? Object.keys(courseContent) : [],
    hasModules: !!courseContent?.modules,
    modulesCount: courseContent?.modules?.length || 0,
  });

  if (!courseContent || !courseContent.modules) {
    console.log("❌ getAllContentItems - No courseContent or modules, returning empty array");
    return [];
  }

  const items: any[] = [];

  courseContent.modules.forEach((module: any, moduleIndex: number) => {
    console.log(`🔍 Processing module ${moduleIndex}:`, {
      slug: module.slug,
      title: module.title,
      lessonsCount: module.lessons?.length || 0,
    });

    module.lessons?.forEach((lesson: any, lessonIndex: number) => {
      console.log(`🔍 Processing lesson ${lessonIndex}:`, {
        slug: lesson.slug,
        title: lesson.title,
        filesCount: lesson.files?.length || 0,
        files: lesson.files?.map((f: any) => ({
          path: f.path,
          title: f.title,
          type: f.type,
          hasTitle: !!f.title,
          titleLength: f.title?.length || 0,
        })) || []
      });

      // Include ALL files from each lesson, not just the best one
      lesson.files?.forEach((file: any, fileIndex: number) => {
        console.log(`🔍 Processing file ${fileIndex}:`, {
          path: file.path,
          title: file.title,
          type: file.type,
          hasTitle: !!file.title,
          titleLength: file.title?.length || 0,
          isEmpty: !file || !file.title || file.title === "",
        });

        // Skip empty or invalid files
        if (!file || !file.title || file.title === "") {
          console.log(`⚠️ Skipping invalid file:`, file);
          return;
        }

        // Create a lesson object with moduleSlug added
        const lessonWithModule = {
          ...lesson,
          moduleSlug: module.slug,
        };

        const item = {
          id: file.path || `lesson-${lesson.slug}-${file.type}`,
          title: file.title,
          type: file.type,
          duration: file.meta?.duration_sec?.toString(),
          completed: false,
          locked: false,
          active: false,
          lesson: lessonWithModule, // Keep reference to lesson with moduleSlug for content loading
          file: file, // Keep reference to the specific file
        };

        console.log(`✅ Adding item:`, {
          id: item.id,
          title: item.title,
          type: item.type,
          lessonSlug: item.lesson.slug,
          moduleSlug: item.lesson.moduleSlug,
        });

        items.push(item);
      });
    });
  });

  console.log(`🎯 getAllContentItems - Final result:`, {
    totalItems: items.length,
    items: items.map((item, index) => ({
      index,
      id: item.id,
      title: item.title,
      type: item.type,
      lessonSlug: item.lesson?.slug,
      moduleSlug: item.lesson?.moduleSlug,
    }))
  });

  return items;
}

/**
 * Gets all files for a specific lesson from the content items
 *
 * @param allContentItems - All content items from the course
 * @param lessonSlug - The lesson slug to get files for
 * @returns Array of content items that belong to the specified lesson
 */
export function getFilesForLesson(
  allContentItems: any[],
  lessonSlug: string
): any[] {
  return allContentItems.filter((item) => item.lesson?.slug === lessonSlug);
}

/**
 * Checks if the current file is the last file in its lesson
 *
 * @param currentItem - The current content item
 * @param allContentItems - All content items from the course
 * @returns True if this is the last file in the lesson
 */
export function isLastFileInLesson(
  currentItem: any,
  allContentItems: any[]
): boolean {
  if (!currentItem?.lesson?.slug) return false;

  const lessonFiles = getFilesForLesson(
    allContentItems,
    currentItem.lesson.slug
  );
  if (lessonFiles.length === 0) return false;

  // Find the current item's index within the lesson files
  const currentIndex = lessonFiles.findIndex(
    (item) =>
      item.id === currentItem.id ||
      (item.file?.path === currentItem.file?.path &&
        item.title === currentItem.title)
  );

  return currentIndex === lessonFiles.length - 1;
}

/**
 * Gets the next content item, handling file-by-file navigation within lessons
 *
 * @param currentItem - The current content item
 * @param allContentItems - All content items from the course
 * @returns The next content item, or null if at the end
 */
export function getNextContentItem(
  currentItem: any,
  allContentItems: any[]
): any | null {
  if (!currentItem) return null;

  const currentIndex = allContentItems.findIndex(
    (item) =>
      item.id === currentItem.id ||
      (item.file?.path === currentItem.file?.path &&
        item.title === currentItem.title)
  );

  if (currentIndex === -1 || currentIndex >= allContentItems.length - 1) {
    return null; // At the end of the course
  }

  const nextItem = allContentItems[currentIndex + 1];

  console.log("🔍 getNextContentItem - Next item details:", {
    title: nextItem?.title,
    lessonSlug: nextItem?.lesson?.slug,
    moduleSlug: nextItem?.lesson?.moduleSlug,
    hasModuleSlug: !!nextItem?.lesson?.moduleSlug,
    lessonObject: nextItem?.lesson,
  });

  return nextItem;
}
