/**
 * Utility functions for handling AI-generated course content
 * Supports both Generate Content API and Modify Content API response structures
 * 
 * API Response Formats:
 * 
 * 1. Generate Content API (Simple String Topics):
 * {
 *   "outline": [
 *     {
 *       "section": "Introduction to Laravel",
 *       "description": "Learn the basics of Laravel framework",
 *       "topics": ["What is Laravel", "Installation", "Basic Setup"]
 *     }
 *   ]
 * }
 * 
 * 2. Modify Content API (Object Topics):
 * {
 *   "outline": [
 *     {
 *       "section": "Introduction to Laravel", 
 *       "description": "Learn the basics of Laravel framework",
 *       "topics": [
 *         {
 *           "name": "What is Laravel",
 *           "description": "Laravel is a popular PHP framework..."
 *         },
 *         {
 *           "name": "Installation",
 *           "description": "Learn how to install Laravel..."
 *         }
 *       ]
 *     }
 *   ]
 * }
 */

export interface NormalizedTopic {
  name: string;
  description: string;
}

/**
 * Normalizes topic structure from both AI APIs
 * - Generate Content API: topics are simple strings
 * - Modify Content API: topics are objects with name and description
 * 
 * @param topic - Topic from either API format
 * @returns Normalized topic with name and description
 * 
 * @example
 * // Generate Content API format
 * normalizeTopicStructure("What is Laravel") 
 * // Returns: { name: "What is Laravel", description: "" }
 * 
 * // Modify Content API format  
 * normalizeTopicStructure({ name: "What is Laravel", description: "Laravel is..." })
 * // Returns: { name: "What is Laravel", description: "Laravel is..." }
 */
export const normalizeTopicStructure = (topic: any): NormalizedTopic => {
  if (typeof topic === 'string') {
    // Generate Content API format - simple string
    return {
      name: topic,
      description: ''
    };
  } else if (typeof topic === 'object' && topic !== null) {
    // Modify Content API format - object with name and description
    return {
      name: topic.name || topic.title || 'Untitled Topic',
      description: topic.description || ''
    };
  } else {
    // Fallback for unexpected formats
    return {
      name: 'Unknown Topic',
      description: ''
    };
  }
};

/**
 * Creates default lesson content with placeholder text
 * @param topicName - Name of the topic/lesson
 * @param topicDescription - Description of the topic (if available)
 * @returns HTML content with placeholder text
 */
export const createDefaultLessonContent = (topicName: string, topicDescription: string = ''): string => {
  const content = `
    <div class="lesson-content">
      <h1>${topicName}</h1>
      
      ${topicDescription ? `<p class="lesson-description"><strong>Description:</strong> ${topicDescription}</p>` : ''}
      
      <div class="content-placeholder">
        <!-- Content will be added by the user -->
      </div>
    </div>
  `;
  
  return content.trim();
};

/**
 * Generates a proper file path based on module slug, lesson slug, file title and extension
 * Format: module-slug/lesson-slug/file-title.extension
 * 
 * @param moduleSlug - Module slug
 * @param lessonSlug - Lesson slug  
 * @param fileTitle - File title
 * @param fileType - File type (determines extension)
 * @returns Properly formatted file path
 */
export const generateFilePath = (moduleSlug: string, lessonSlug: string, fileTitle: string, fileType: string): string => {
  // Clean the inputs to prevent corruption
  // Extract just the slug part if moduleSlug contains path separators
  const cleanModuleSlug = moduleSlug.split('/')[0] || 'module-1';
  
  // Extract just the lesson slug part if lessonSlug contains path separators  
  const cleanLessonSlug = lessonSlug.split('/')[0] || 'lesson-1-1';
  
  // Remove any existing file extensions from the title (including double extensions)
  const titleWithoutExtension = fileTitle.replace(/(\.(html|json|txt))+$/gi, '');
  
  // Convert title to slug format (lowercase, replace spaces with hyphens, remove special chars)
  const titleSlug = titleWithoutExtension
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single hyphen
    .replace(/^-+|-+$/g, '') // Remove leading and trailing dashes
    .trim();

  // Ensure we have a valid filename - if empty after cleaning, use a fallback
  const cleanTitleSlug = titleSlug || 'untitled';

  // Determine file extension based on type
  const extension = fileType === 'reading' ? 'html' : 
                   fileType === 'video' || fileType === 'quiz' || fileType === 'assignment' ? 'json' : 
                   'txt';
  
  return `${cleanModuleSlug}/${cleanLessonSlug}/${cleanTitleSlug}.${extension}`;
};

/**
 * Converts AI-generated content to course structure
 * Handles both API response formats and creates proper module/lesson structure
 * 
 * @param aiContent - AI-generated content from either API
 * @param courseTitle - Optional course title
 * @returns Course structure ready for database storage
 * 
 * @example
 * const courseStructure = convertAIContentToCourseStructure(aiResponse, "Laravel Course");
 * // Creates modules and lessons from AI content
 */
export const convertAIContentToCourseStructure = (aiContent: any, courseTitle?: string) => {
  if (!aiContent || !aiContent.outline) {
    throw new Error("Invalid AI content structure");
  }

  console.log("Converting AI content to course structure:", aiContent);

  const modules = aiContent.outline.map((section: any, moduleIndex: number) => {
    console.log(`Processing section ${moduleIndex + 1}:`, section);
    
    // Generate module slug
    const moduleSlug = `module-${moduleIndex + 1}`;
    
    // Create lessons from topics - handle both string and object formats
    const lessons = section.topics.map((topic: any, lessonIndex: number) => {
      // Normalize topic structure from both APIs
      const normalizedTopic = normalizeTopicStructure(topic);
      
      console.log(`Creating lesson ${lessonIndex + 1}:`, normalizedTopic);
      
      // Generate lesson slug
      const lessonSlug = `lesson-${moduleIndex + 1}-${lessonIndex + 1}`;
      
      // Generate proper file path using slugs and title
      const filePath = generateFilePath(moduleSlug, lessonSlug, normalizedTopic.name, "reading");
      
      // Create default content for the lesson
      const defaultContent = createDefaultLessonContent(normalizedTopic.name, normalizedTopic.description);
      
      return {
        slug: lessonSlug,
        order: lessonIndex + 1,
        title: normalizedTopic.name,
        description: normalizedTopic.description,
        files: [
          {
            path: filePath,
            type: "reading",
            title: normalizedTopic.name,
            order: 1,
            meta: {
              duration_sec: 1800 // 30 minutes default
            },
            // Add default content that will be saved as draft
            defaultContent: defaultContent
          }
        ]
      };
    });

    return {
      slug: moduleSlug,
      order: moduleIndex + 1,
      title: section.section,
      description: section.description,
      lessons: lessons
    };
  });

  const result = {
    title: courseTitle || "AI Generated Course",
    modules: modules
  };

  console.log("Final course structure:", result);
  return result;
}; 