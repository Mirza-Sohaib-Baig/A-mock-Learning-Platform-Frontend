"use client";

import { CourseContentMain } from "../../_components/course-content-main";
import { CourseContentSidebar } from "../../_components/course-content-sidebar";
import { CourseHeader } from "../../_components/course-header";
import { CourseInfoSidebar } from "../../_components/course-info-sidebar";
import { useCourseNavigation } from "../../_hooks/use-course-navigation";

export default function VideoDemoPage() {
  const {
    courseData,
    currentContent,
    setCurrentContent,
    goToNextContent,
    goToPreviousContent,
    canGoToNext,
    canGoToPrevious,
  } = useCourseNavigation("fundamentals-of-python");

  // Force video content for demo
  const videoContent = {
    id: "video-intro",
    type: "video" as const,
    title: "Video.mkv.json.md",
    duration: "15 minutes",
    completed: false,
    locked: false,
    active: true,
    content: "This is a video introduction to Python programming concepts.",
  };

  if (!courseData) {
    return <div>Loading...</div>;
  }

  return (
    <div className="h-screen bg-white flex overflow-hidden">
      {/* Left Sidebar - Course Navigation (goes to very top) */}
      <CourseContentSidebar
        courseContent={courseData.content}
        currentContent={videoContent}
        onContentSelect={setCurrentContent}
      />

      {/* Right side content area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <CourseHeader courseName={courseData.name} />

        {/* Main content area */}
        <div className="flex flex-1 overflow-hidden">
          {/* Main Content Area */}
          <CourseContentMain
            content={videoContent}
            onNext={goToNextContent}
            onPrevious={goToPreviousContent}
            canGoNext={canGoToNext}
            canGoPrevious={canGoToPrevious}
          />

          {/* Right Sidebar - Learning Goals and Resources */}
          <CourseInfoSidebar />
        </div>
      </div>
    </div>
  );
}
