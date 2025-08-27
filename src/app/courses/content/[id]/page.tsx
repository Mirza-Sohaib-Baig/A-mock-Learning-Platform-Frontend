"use client";

import { use } from "react";
import { CourseContentMain } from "../../_components/course-content-main";
import { CourseContentSidebar } from "../../_components/course-content-sidebar";
import { CourseInfoSidebar } from "../../_components/course-info-sidebar";
import { useCourseNavigation } from "../../_hooks/use-course-navigation";

export default function CourseContentsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const {
    courseData,
    currentContent,
    setCurrentContent,
    goToNextContent,
    goToPreviousContent,
    canGoToNext,
    canGoToPrevious,
  } = useCourseNavigation(id);
  return (
    <div className="h-screen flex overflow-hidden">
      <CourseContentSidebar
        courseContent={courseData?.content || []}
        currentContent={currentContent}
        onContentSelect={setCurrentContent}
      />
      <main className="flex-1 flex flex-col min-h-0">
        <CourseContentMain
          content={currentContent}
          onNext={goToNextContent}
          onPrevious={goToPreviousContent}
          canGoNext={canGoToNext}
          canGoPrevious={canGoToPrevious}
        />
      </main>
      <CourseInfoSidebar currentContent={currentContent} />
    </div>
  );
}
