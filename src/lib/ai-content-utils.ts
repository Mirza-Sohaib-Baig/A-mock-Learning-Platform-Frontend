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
    
    // Create lessons from topics - handle both string and object formats
    const lessons = section.topics.map((topic: any, lessonIndex: number) => {
      // Normalize topic structure from both APIs
      const normalizedTopic = normalizeTopicStructure(topic);
      
      console.log(`Creating lesson ${lessonIndex + 1}:`, normalizedTopic);
      
      return {
        slug: `lesson-${moduleIndex + 1}-${lessonIndex + 1}`,
        order: lessonIndex + 1,
        title: normalizedTopic.name,
        description: normalizedTopic.description,
        files: [
          {
            path: `content-${moduleIndex + 1}-${lessonIndex + 1}`,
            type: "reading",
            title: normalizedTopic.name,
            order: 1,
            meta: {
              duration_sec: 1800 // 30 minutes default
            }
          }
        ]
      };
    });

    return {
      slug: `module-${moduleIndex + 1}`,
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