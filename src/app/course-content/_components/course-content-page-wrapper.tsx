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
    <React.Fragment>
      <div className="flex h-screen">
        <CourseContentSidebar
          courseContent={courseContent}
          onContentSelect={() => {}}
        />
        <main className="flex-1">
          <Header>
            <HeaderTitle>Course Content</HeaderTitle>
          </Header>
          {children}
        </main>
      </div>
    </React.Fragment>
  );
}
