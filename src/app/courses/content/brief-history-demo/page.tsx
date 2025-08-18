"use client";

import { use } from "react";
import { CourseContentSidebar } from "../[id]/_components/course-content-sidebar";
import { CourseContentMain } from "../[id]/_components/course-content-main";
import { CourseInfoSidebar } from "../[id]/_components/course-info-sidebar";
import { CourseHeader } from "../[id]/_components/course-header";
import { useCourseNavigation } from "../[id]/_hooks/use-course-navigation";

export default function BriefHistoryDemoPage() {
  const {
    courseData,
    currentContent,
    setCurrentContent,
    goToNextContent,
    goToPreviousContent,
    canGoToNext,
    canGoToPrevious
  } = useCourseNavigation("fundamentals-of-python");

  // Force brief history content for demo
  const briefHistoryContent = {
    id: "reading-brief-history",
    type: "reading" as const,
    title: "Brief-History.md",
    duration: "22 minutes",
    completed: false,
    locked: false,
    active: true,
    content: `🌟 Introduction

Welcome to the dynamic world of Python programming. As we navigate a digital-centric era, Python's role becomes increasingly pivotal. In this course, you will actively explore Python's multifaceted applications and enhance your proficiency, equipping you to excel in various professional landscapes with this versatile language.

Why Python? A Deeper Perspective

Python's ascent in popularity is rooted in its user-friendliness and adaptability. It's the preferred choice for beginners and expert developers, renowned for its elegant handling of complex data and a vast spectrum of programming capabilities. Through this course, you'll engage in hands-on learning and explore Python's practical applications in web scraping, data visualization, API integration, and more.Python's influence spans across diverse sectors:

Category

Web Development
Python frameworks like Django and Flask make complex web application development straightforward and efficient.

Data Analysis and Visualization
Tools such as Pandas and Matplotlib make Python essential for data analysis, complementing platforms like R and MATLAB.

Machine Learning and AI
Libraries like TensorFlow and scikit-learn position Python at the forefront of AI and ML, simplifying advanced model development.

Automation and Scripting
Python enhances productivity by automating repetitive tasks and streamlining workflows across various fields.

APIs and Microservices
Python is key in developing robust APIs and microservices, which are vital for modern software interconnectivity.

Python's Advantages Over Other Languages`
  };

  if (!courseData) {
    return <div>Loading...</div>;
  }

  return (
    <div className="h-screen bg-white flex overflow-hidden">
      {/* Left Sidebar - Course Navigation (goes to very top) */}
      <CourseContentSidebar
        courseContent={courseData.content}
        currentContent={briefHistoryContent}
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
            content={briefHistoryContent}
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
