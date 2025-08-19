"use client";

import { Header, HeaderTitle } from "@/components/header";
import { useCourseContentState } from "@/hooks/use-course-content-state";
import { CourseDetailService } from "@/services/course-detail-service";
import { useQuery } from "@tanstack/react-query";
import { useParams } from "next/navigation";
import { useQueryState } from "nuqs";
import React, { useEffect, useMemo } from "react";
import { ContentItem, CourseContentSidebar } from "./course-content-sidebar";

const fileTypes = ["video", "reading", "assignment", "exam"];

export function CourseContentPageWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const { courseId } = useParams();
  const { setCourseContent, setCourseId, setActiveFileIndex, setActiveFile } =
    useCourseContentState();
  const [fileIndex, setFileIndex] = useQueryState("file");

  const { data: courseData, isSuccess } = useQuery({
    queryKey: ["course", courseId],
    queryFn: () => CourseDetailService.getCourse(courseId as string),
  });

  useEffect(() => {
    if (isSuccess) {
      console.log("courseData", courseData);
      setCourseContent(courseData.data.manifest);
      setCourseId(courseData.data.courseId);
    }
  }, [isSuccess, courseData, setCourseContent, setCourseId]);

  const courseContent = useMemo(() => {
    if (!courseData) return [];
    return courseData.data.manifest.modules.map((module, moduleIndex) => ({
      id: module.slug,
      title: module.title,
      lessons: module.lessons.map((lesson, lessonIndex) => ({
        id: lesson.slug,
        title: lesson.title,
        items: lesson.files.map((file, itemIndex) => ({
          id: file.path,
          title: file.title,
          type: fileTypes.includes(file.type) ? file.type : "reading",
          duration: file.meta?.duration_sec?.toString(),
          completed: false,
          locked: false,
          active: itemIndex === Number(fileIndex),
        })),
        expanded: lessonIndex === 0,
      })),
      expanded: moduleIndex === 0,
    }));
  }, [courseData, fileIndex]);

  const onContentSelect = (content: ContentItem, index: number) => {
    console.log("content", content);
    console.log("index", index);
    if (!index) {
      setFileIndex("0");
      setActiveFileIndex(0);
      setActiveFile(content);
    } else {
      setFileIndex(index.toString());
      setActiveFileIndex(index);
      setActiveFile(content);
    }
  };

  return (
    <React.Fragment>
      <div className="flex h-screen">
        <CourseContentSidebar
          courseContent={courseContent}
          onContentSelect={onContentSelect}
        />
        <main className="flex-1">
          <Header>
            <HeaderTitle>{courseData?.data.title}</HeaderTitle>
          </Header>
          {children}
        </main>
      </div>
    </React.Fragment>
  );
}
