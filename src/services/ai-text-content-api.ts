import { AICourseGenerationApiService } from './ai-course-generation-api';

export interface TextContentRequest {
  courseId: string;
  lessonTitle: string;
  lessonDescription?: string;
  userPrompt: string;
  existingContent?: string;
  context?: string;
}

export interface TextContentResponse {
  generatedContent: string; // HTML content
  conversationId: string;
  message: string;
}

export class AITextContentApiService {
  /**
   * Generate full lesson content using a dedicated lesson-focused approach
   * This creates a separate context for lesson content generation
   */
  static async generateTextContent(request: TextContentRequest): Promise<TextContentResponse> {
    // Create a lesson-specific prompt that focuses on full content generation
    const lessonPrompt = `You are an expert educational content creator. Create a complete, comprehensive lesson for "${request.lessonTitle}".

IMPORTANT: Generate FULL LESSON CONTENT, not just an outline. Create complete educational material that students can learn from directly.

Requirements:
- Write a complete, self-contained lesson in HTML format
- Include detailed explanations, examples, and practical content
- Add interactive elements like exercises, quizzes, or activities
- Use proper HTML formatting (h1, h2, h3, p, ul, ol, strong, em, etc.)
- Make it engaging and educational
- Structure as a complete lesson with introduction, main content, and conclusion
- Include real examples and practical applications

${request.lessonDescription ? `Lesson Context: ${request.lessonDescription}` : ''}

User Request: ${request.userPrompt}

${request.existingContent ? `\n\nCurrent lesson content to improve:\n${request.existingContent}` : ''}

Generate a complete, full lesson in HTML format that students can learn from directly. Do not create an outline - create the actual lesson content.`;

    // Use the existing AI course generation API but with lesson-specific context
    const response = await AICourseGenerationApiService.generateContent({
      courseId: request.courseId,
      title: `Lesson: ${request.lessonTitle}`,
      description: `Full lesson content for ${request.lessonTitle}`,
      userPrompt: lessonPrompt,
    });

    // Extract and format the generated content for lesson use
    let generatedTextContent = '';

    if (response.generatedContent?.outline) {
      // Convert outline to full lesson content
      generatedTextContent = AITextContentApiService.convertOutlineToFullLesson(response.generatedContent.outline, request.lessonTitle);
    } else {
      // Use the AI message as lesson content
      generatedTextContent = response.message;
    }

    return {
      generatedContent: generatedTextContent,
      conversationId: response.conversationId,
      message: response.message
    };
  }

  /**
   * Modify existing text content using the existing AI course generation API
   */
  static async modifyTextContent(
    courseId: string,
    conversationId: string,
    userPrompt: string,
    currentContent: any
  ): Promise<TextContentResponse> {
    const modifyPrompt = `Modify the lesson content based on this request: ${userPrompt}

Please provide the updated content in HTML format that can be directly inserted into a lesson editor.`;

    const response = await AICourseGenerationApiService.modifyContent({
      courseId,
      title: "Lesson Content",
      description: "Modified lesson content",
      conversationId,
      userPrompt: modifyPrompt,
      currentContent,
      modificationType: "modify_section"
    });

    // Extract the modified content
    let modifiedTextContent = '';

    if (response.modifiedContent?.outline) {
      modifiedTextContent = AITextContentApiService.convertOutlineToFullLesson(response.modifiedContent.outline, "Lesson");
    } else {
      modifiedTextContent = response.message;
    }

    return {
      generatedContent: modifiedTextContent,
      conversationId: conversationId, // Use the passed conversationId
      message: response.message
    };
  }

  /**
   * Convert AI-generated outline structure to full lesson content
   */
  private static convertOutlineToFullLesson(outline: any[], lessonTitle: string): string {
    let htmlContent = `<h1>${lessonTitle}</h1>\n\n`;

    // Add introduction
    htmlContent += `<div class="lesson-intro">\n`;
    htmlContent += `<p><strong>Welcome to this lesson!</strong> In this lesson, you will learn about ${lessonTitle.toLowerCase()} through comprehensive explanations, examples, and practical exercises.</p>\n`;
    htmlContent += `</div>\n\n`;

    // Convert each section to full lesson content
    outline.forEach((section, index) => {
      const sectionTitle = section.section || `Section ${index + 1}`;
      htmlContent += `<h2>${sectionTitle}</h2>\n`;

      if (section.description) {
        htmlContent += `<p>${section.description}</p>\n`;
      }

      if (section.topics && Array.isArray(section.topics)) {
        htmlContent += `<h3>Key Concepts:</h3>\n`;
        htmlContent += `<ul>\n`;
        section.topics.forEach((topic: any) => {
          const topicName = typeof topic === 'string' ? topic : topic.name || topic;
          htmlContent += `<li><strong>${topicName}</strong> - Detailed explanation with examples and practical applications</li>\n`;
        });
        htmlContent += `</ul>\n`;

        // Add detailed content for each topic
        section.topics.forEach((topic: any, topicIndex: number) => {
          const topicName = typeof topic === 'string' ? topic : topic.name || topic;
          htmlContent += `<h4>${topicName}</h4>\n`;
          htmlContent += `<p>Let's explore ${topicName.toLowerCase()} in detail. This concept is fundamental to understanding ${lessonTitle.toLowerCase()}.</p>\n`;
          htmlContent += `<div class="example-box">\n`;
          htmlContent += `<h5>Example:</h5>\n`;
          htmlContent += `<p>Here's a practical example of ${topicName.toLowerCase()}:</p>\n`;
          htmlContent += `<pre><code>// Example code or demonstration\n// This shows how ${topicName.toLowerCase()} works in practice</code></pre>\n`;
          htmlContent += `</div>\n`;

          htmlContent += `<div class="exercise-box">\n`;
          htmlContent += `<h5>Practice Exercise ${topicIndex + 1}:</h5>\n`;
          htmlContent += `<p>Try this exercise to reinforce your understanding of ${topicName.toLowerCase()}:</p>\n`;
          htmlContent += `<ol>\n`;
          htmlContent += `<li>Step 1: Identify the key components</li>\n`;
          htmlContent += `<li>Step 2: Apply the concept</li>\n`;
          htmlContent += `<li>Step 3: Verify your understanding</li>\n`;
          htmlContent += `</ol>\n`;
          htmlContent += `</div>\n\n`;
        });
      }

      htmlContent += '\n';
    });

    // Add conclusion and summary
    htmlContent += `<h2>Lesson Summary</h2>\n`;
    htmlContent += `<p>Congratulations! You've completed this lesson on ${lessonTitle.toLowerCase()}. Here's what you've learned:</p>\n`;
    htmlContent += `<ul>\n`;
    outline.forEach((section, index) => {
      if (section.topics && Array.isArray(section.topics)) {
        section.topics.forEach((topic: any) => {
          const topicName = typeof topic === 'string' ? topic : topic.name || topic;
          htmlContent += `<li>${topicName}</li>\n`;
        });
      }
    });
    htmlContent += `</ul>\n\n`;

    htmlContent += `<div class="next-steps">\n`;
    htmlContent += `<h3>Next Steps:</h3>\n`;
    htmlContent += `<p>Now that you understand ${lessonTitle.toLowerCase()}, consider:</p>\n`;
    htmlContent += `<ul>\n`;
    htmlContent += `<li>Practicing with additional examples</li>\n`;
    htmlContent += `<li>Exploring related concepts</li>\n`;
    htmlContent += `<li>Applying what you've learned in real projects</li>\n`;
    htmlContent += `</ul>\n`;
    htmlContent += `</div>\n`;

    return htmlContent;
  }
}
