"use client";

import { CourseContentMain } from "../_components/course-content-main";
import { CourseInfoSidebar } from "../_components/course-info-sidebar";

export default function CourseContentPage() {
  return (
    <div className="flex h-full min-h-0 overflow-hidden">
      <CourseContentMain
        content={null}
        onNext={() => {}}
        onPrevious={() => {}}
        canGoNext={false}
        canGoPrevious={false}
      />
      <CourseInfoSidebar />
    </div>
  );
}
