"use client";

import { Header, HeaderTitle } from "@/components/header";
import React from "react";
import { courseContent } from "../_mock-data/course-content";
import { CourseContentSidebar } from "./course-content-sidebar";

export function CourseContentPageWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen overflow-hidden">
      <CourseContentSidebar
        courseContent={courseContent}
        onContentSelect={() => {}}
      />
      <main className="flex-1 flex flex-col min-h-0">
        <Header>
          <HeaderTitle>Course Content</HeaderTitle>
        </Header>
        <div className="flex-1 min-h-0">{children}</div>
      </main>
    </div>
  );
}
