"use client";

import { useCourseContentState } from "@/hooks/use-course-content-state";
import { getAllContentItems, loadLessonContent } from "@/lib/course-content-utils";
import { getFile } from "@/services/digital-ocean-api";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { CourseContentMain } from "../_components/course-content-main";
import { CourseInfoSidebar } from "../_components/course-info-sidebar";

export default function CourseContentPage() {
  const { courseId, activeFile, courseContent, activeFileIndex, setActiveFile, setActiveFileIndex } = useCourseContentState();
  const params = useParams();
  const urlCourseId = params.courseId as string;
  const [contentData, setContentData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [isQuizTaking, setIsQuizTaking] = useState(false);
  const router = useRouter();

  // Create a flat list of all content items for navigation using utility function
  const allContentItems = useMemo(() => {
    const items = getAllContentItems(courseContent);
    console.log('All content items:', items.map(item => ({ 
      id: item.id, 
      title: item.title, 
      type: item.type,
      hasFile: !!item.file 
    })));
    return items;
  }, [courseContent]);

  // Determine navigation state
  const canGoNext = activeFileIndex < allContentItems.length - 1;
  const canGoPrevious = activeFileIndex > 0;

  // Fetch content when activeFile changes
  useEffect(() => {
    const fetchContent = async () => {
      if (!activeFile || !urlCourseId) {
        console.log('Missing activeFile or urlCourseId:', { activeFile, urlCourseId });
        return;
      }

      console.log('Fetching content for:', activeFile);
      console.log('ActiveFile details:', {
        id: activeFile.id,
        title: activeFile.title,
        type: activeFile.type,
        hasFile: !!activeFile.file,
        fileType: activeFile.file?.type,
        filePath: activeFile.file?.path,
        hasLesson: !!activeFile.lesson,
        lessonTitle: activeFile.lesson?.title
      });
      console.log('Course ID from state:', courseId);
      console.log('Course ID from URL params:', urlCourseId);
      console.log('File path for API call:', activeFile.file?.path);
      console.log('Full API URL would be:', `/api/learner/courses/${urlCourseId}/files/${activeFile.file?.path}`);
      setLoading(true);
      try {
        // Check if activeFile has a specific file reference
        if (activeFile.file && activeFile.file.path) {
          console.log('Using specific file reference:', activeFile.file);
          // Use the specific file reference
          const file = activeFile.file;
          
          if (file.type === 'video') {
            // Handle video content
            const response = await getFile(urlCourseId, file.path);
            if (response.code === 200 && response.data) {
              let videoData: any = response.data.content;
              if (typeof videoData === 'string') {
                try {
                  videoData = JSON.parse(videoData);
                } catch (e) {
                  console.error('Failed to parse video data:', e);
                  // If parsing fails, treat as direct video URL
                  videoData = { url: response.data.content };
                }
              }
              console.log('Setting video content:', videoData);
              setContentData(videoData);
            } else {
              throw new Error('Failed to load video content');
            }
          } else if (file.type === 'reading') {
            // For reading files, try to fetch from API first, then fall back to default content
            if (!file.path) {
              console.error('No file path available for reading content');
              if (file.defaultContent) {
                setContentData(file.defaultContent);
              } else {
                throw new Error('No content available');
              }
            } else {
              try {
              console.log('Making API call to fetch reading content for path:', file.path);
              const response = await getFile(urlCourseId, file.path);
              console.log('API response for reading content:', response);
              
              if (response.code === 200 && response.data && response.data.content) {
                console.log('Setting reading content from API:', response.data.content);
                setContentData(response.data.content);
              } else if (file.defaultContent) {
                console.log('API response empty, using default content:', file.defaultContent);
                setContentData(file.defaultContent);
              } else {
                console.error('No content available from API or default');
                throw new Error('No content available');
              }
            } catch (error) {
              console.error('Failed to fetch reading content from API, using default:', error);
              if (file.defaultContent) {
                setContentData(file.defaultContent);
              } else {
                console.error('No default content available either');
                throw new Error('No content available');
              }
            }
            }
          } else {
            // Load content from API for other file types
            const response = await getFile(urlCourseId, file.path);
            if (response.code === 200 && response.data) {
              let content = response.data.content;
              
              // Parse content based on type and file extension
              if (file.path.endsWith('.json')) {
                try {
                  content = JSON.parse(content);
                } catch (e) {
                  console.error('Failed to parse JSON content:', e);
                }
              }
              
              // Handle HTML content that might contain JSON
              if (typeof content === 'string') {
                try {
                  // Check if HTML content contains JSON
                  if (content.trim().startsWith('{') || content.trim().startsWith('[')) {
                    content = JSON.parse(content);
                  }
                } catch (e) {
                  // If parsing fails, keep as HTML
                  console.log('Content is HTML, keeping as string');
                }
              }
              
              console.log('Setting API content:', content);
              setContentData(content);
            } else {
              throw new Error('Failed to load content from API');
            }
          }
        } else {
          console.log('No file reference or file path found, using fallback logic');
          console.log('ActiveFile structure:', JSON.stringify(activeFile, null, 2));
          // Fallback to old logic for backward compatibility
          let targetLesson: any = null;
          
          if (courseContent && courseContent.modules) {
            for (const courseModule of courseContent.modules) {
              for (const lesson of courseModule.lessons) {
                const displayFile = lesson.files?.find((file: any) => 
                  file.path === activeFile.id || 
                  file.title === activeFile.title
                );
                if (displayFile) {
                  targetLesson = lesson;
                  break;
                }
              }
              if (targetLesson) break;
            }
          }

          if (!targetLesson) {
            throw new Error('Lesson not found for this file');
          }

          // Use the utility function to load lesson content
          const content = await loadLessonContent(urlCourseId, targetLesson, getFile);
          console.log('Setting lesson content:', content);
          setContentData(content);
        }
      } catch (error) {
        console.error('Error fetching content:', error);
        setContentData({ error: 'Failed to load content' });
      } finally {
        setLoading(false);
      }
    };

    fetchContent();
  }, [activeFile, urlCourseId, courseContent]);

  // Get the first content item if no active file is set
  useEffect(() => {
    if (!activeFile && allContentItems.length > 0) {
      const firstItem = allContentItems[0];
      setActiveFile({
        id: firstItem.id,
        title: firstItem.title,
        type: firstItem.type as "reading" | "video" | "assignment" | "exam",
        duration: firstItem.duration,
        completed: false,
        locked: false,
        active: true,
        file: firstItem.file, // Pass the file reference
        lesson: firstItem.lesson, // Pass the lesson reference
      });
      setActiveFileIndex(0);
    }
  }, [activeFile, allContentItems, setActiveFile, setActiveFileIndex]);

  const handleNext = () => {
    if (canGoNext && allContentItems[activeFileIndex + 1]) {
      const nextItem = allContentItems[activeFileIndex + 1];
      setActiveFile({
        id: nextItem.id,
        title: nextItem.title,
        type: nextItem.type as "reading" | "video" | "assignment" | "exam",
        duration: nextItem.duration,
        completed: false,
        locked: false,
        active: true,
        file: nextItem.file, // Pass the file reference
        lesson: nextItem.lesson, // Pass the lesson reference
      });
      setActiveFileIndex(activeFileIndex + 1);
      console.log('Navigating to next item:', nextItem.title, 'with file:', nextItem.file);
    } else {
      router.push(`/courses/`);
    }
  };

  const handlePrevious = () => {
    if (canGoPrevious && allContentItems[activeFileIndex - 1]) {
      const previousItem = allContentItems[activeFileIndex - 1];
      setActiveFile({
        id: previousItem.id,
        title: previousItem.title,
        type: previousItem.type as "reading" | "video" | "assignment" | "exam",
        duration: previousItem.duration,
        completed: false,
        locked: false,
        active: true,
        file: previousItem.file, // Pass the file reference
        lesson: previousItem.lesson, // Pass the lesson reference
      });
      setActiveFileIndex(activeFileIndex - 1);
      console.log('Navigating to previous item:', previousItem.title, 'with file:', previousItem.file);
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
