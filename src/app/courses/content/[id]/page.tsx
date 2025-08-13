"use client";

import { use } from "react";
import { CourseContentSidebar } from "./_components/course-content-sidebar";
import { CourseContentMain } from "./_components/course-content-main";
import { CourseInfoSidebar } from "./_components/course-info-sidebar";
import { CourseHeader } from "./_components/course-header";
import { useCourseNavigation } from "./_hooks/use-course-navigation";

interface CourseContentPageProps {
  params: Promise<{ id: string }>;
}

export default function CourseContentPage({ params }: CourseContentPageProps) {
  const { id } = use(params);
  const {
    courseData,
    currentContent,
    setCurrentContent,
    goToNextContent,
    goToPreviousContent,
    canGoToNext,
    canGoToPrevious
  } = useCourseNavigation(id);

  if (!courseData) {
    return <div>Loading...</div>;
  }

  return (
    <div className="h-screen bg-white flex overflow-hidden">
      {/* Left Sidebar - Course Navigation (goes to very top) */}
      <CourseContentSidebar
        courseContent={courseData.content}
        currentContent={currentContent}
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
            content={currentContent}
            onNext={goToNextContent}
            onPrevious={goToPreviousContent}
            canGoNext={canGoToNext}
            canGoPrevious={canGoToPrevious}
          />

          {/* Right Sidebar - Learning Goals and Resources */}
          {currentContent?.type !== "assignment" && <CourseInfoSidebar />}
        </div>
      </div>
    </div>
  );
}
