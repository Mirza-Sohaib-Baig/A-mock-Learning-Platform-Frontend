"use client";

import { useCourseContentState } from "@/hooks/use-course-content-state";
import { getFile } from "@/services/digital-ocean-api";
import { useEffect, useMemo, useState } from "react";
import { CourseContentMain } from "../_components/course-content-main";
import { CourseInfoSidebar } from "../_components/course-info-sidebar";

export default function CourseContentPage() {
  const { courseId, activeFile, courseContent, activeFileIndex, setActiveFile, setActiveFileIndex } = useCourseContentState();
  const [contentData, setContentData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isQuizTaking, setIsQuizTaking] = useState(false);

  // Create a flat list of all content items for navigation
  const allContentItems = useMemo(() => {
    if (!courseContent || !courseContent.modules) return [];
    
    const items: any[] = [];
    courseContent.modules.forEach((module: any) => {
      module.lessons?.forEach((lesson: any) => {
        lesson.files?.forEach((file: any) => {
          items.push({
            id: file.path,
            title: file.title,
            type: file.type,
            duration: file.meta?.duration_sec?.toString(),
            completed: false,
            locked: false,
            active: false,
          });
        });
      });
    });
    return items;
  }, [courseContent]);

  // Determine navigation state
  const canGoNext = activeFileIndex < allContentItems.length - 1;
  const canGoPrevious = activeFileIndex > 0;

  // Fetch content when activeFile changes
  useEffect(() => {
    const fetchContent = async () => {
      if (!activeFile || !courseId) return;

      setLoading(true);
      try {
        const response = await getFile(courseId, activeFile.id);
        
        if (response.code === 200 && response.data) {
          const content = response.data.content;
          const contentType = response.data.contentType;
          
          let parsedContent = content;
          
          // Parse content based on type and file extension
          if (contentType === 'application/json' || activeFile.id.endsWith('.json')) {
            try {
              parsedContent = JSON.parse(content);
            } catch (e) {
              console.error('Failed to parse JSON content:', e);
              parsedContent = content;
            }
          }
          
          // Handle HTML content that might contain JSON
          if (contentType === 'text/html' && typeof content === 'string') {
            try {
              // Check if HTML content contains JSON
              if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
                parsedContent = JSON.parse(content);
              }
            } catch (e) {
              // If parsing fails, keep as HTML
              parsedContent = content;
            }
          }
          
          setContentData(parsedContent);
        } else {
          throw new Error('Failed to fetch content from API');
        }
      } catch (error) {
        console.error('Error fetching content:', error);
        setContentData({ error: 'Failed to load content' });
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [activeFile, courseId]);

  // Get the first content item if no active file is set
  useEffect(() => {
    if (!activeFile && courseContent && courseContent.modules && courseContent.modules.length > 0) {
      const firstModule = courseContent.modules[0];
      if (firstModule.lessons && firstModule.lessons.length > 0) {
        const firstLesson = firstModule.lessons[0];
        if (firstLesson.files && firstLesson.files.length > 0) {
          const firstFile = firstLesson.files[0];
          // Set the first file as active
          setActiveFile({
            id: firstFile.path,
            title: firstFile.title,
            type: firstFile.type as "reading" | "video" | "assignment" | "exam",
            duration: firstFile.meta?.duration_sec?.toString(),
            completed: false,
            locked: false,
            active: true,
          });
          setActiveFileIndex(0);
        }
      }
    }
  }, [activeFile, courseContent, setActiveFile, setActiveFileIndex]);

  const handleNext = () => {
    if (canGoNext && allContentItems[activeFileIndex + 1]) {
      const nextItem = allContentItems[activeFileIndex + 1];
      setActiveFile({
        ...nextItem,
        active: true,
      });
      setActiveFileIndex(activeFileIndex + 1);
      console.log('Navigating to next item:', nextItem.title);
    }
  };

  const handlePrevious = () => {
    if (canGoPrevious && allContentItems[activeFileIndex - 1]) {
      const previousItem = allContentItems[activeFileIndex - 1];
      setActiveFile({
        ...previousItem,
        active: true,
      });
      setActiveFileIndex(activeFileIndex - 1);
      console.log('Navigating to previous item:', previousItem.title);
    }
  };

  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      <CourseContentMain
        activeFile={activeFile}
        contentData={contentData}
        loading={loading}
        onNext={handleNext}
        onPrevious={handlePrevious}
        canGoNext={canGoNext}
        canGoPrevious={canGoPrevious}
        onQuizTakingChange={setIsQuizTaking}
        courseContent={courseContent}
      />
      {!isQuizTaking && <CourseInfoSidebar />}
    </div>
  );
}
