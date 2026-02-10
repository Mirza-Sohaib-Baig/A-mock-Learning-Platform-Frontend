"use client";

import { Header, HeaderTitle } from "@/components/header";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLearnerCourse } from "@/hooks/use-learner-courses";
import { Loader2 } from "lucide-react";
import { useParams } from "next/navigation";
import React from "react";
import { CommentsTabContent } from "../_components/comments-tab-content";
import { CourseOverviewBanner } from "../_components/course-overview-banner";
import { CourseRequirements } from "../_components/course-requirements";
import { CurriculumTabContent } from "../_components/curriculum-tab-content";
import { FaqTabContent } from "../_components/faq-tab-content";
import { OverviewTabContent } from "../_components/overview-tab-content";
import { Recommendation } from "../_components/recommendation";

export default function CourseOverviewPage() {
  const { id } = useParams();
  const courseId = id as string;

  // Fetch course data using the API
  const { data: course, isLoading, error } = useLearnerCourse(courseId);

  // Calculate total lessons and hours from course manifest
  const totalLessons = course?.manifest?.modules?.reduce((total, module) => {
    return total + (module.lessons?.length || 0);
  }, 0) || 0;

  const totalHours = Math.round((totalLessons * 30) / 60); // Assuming 30 minutes per lesson

  // Helper function to format instructor name
  const formatInstructorName = (instructor: any) => {
    if (!instructor) return 'Unknown Instructor';
    
    const firstName = instructor.firstName || '';
    const lastName = instructor.lastName || '';
    const email = instructor.email || '';
    
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    } else if (firstName) {
      return firstName;
    } else if (lastName) {
      return lastName;
    } else if (email) {
      return email;
    } else {
      return 'Unknown Instructor';
    }
  };

  if (isLoading) {
    return (
      <React.Fragment>
        <Header>
          <HeaderTitle>Courses</HeaderTitle>
        </Header>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-gray-600">Loading course details...</p>
          </div>
        </div>
      </React.Fragment>
    );
  }

  if (error || !course) {
    return (
      <React.Fragment>
        <Header>
          <HeaderTitle>Courses</HeaderTitle>
        </Header>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-red-600">Failed to load course details. Please try again.</p>
          </div>
        </div>
      </React.Fragment>
    );
  }

  return (
    <React.Fragment>
      <Header>
        <HeaderTitle>Courses</HeaderTitle>
      </Header>
      <div className="grid grid-cols-7 h-full">
        <div className="lg:col-span-5 col-span-7">
          <CourseOverviewBanner
            title={course.title}
            author={formatInstructorName(course.instructor)}
            rating={4.9} // TODO: Get from API when available
            reviews={720} // TODO: Get from API when available
            lessons={totalLessons}
            hours={totalHours}
            courseId={courseId}
            image={course.imageUrl || "/images/course-fallback-books.png"}
            course={course}
          />
          <div className="px-6 py-4">
            <Tabs defaultValue="overview">
              <TabsList className="h-12 rounded">
                <TabsTrigger
                  className="rounded data-[state=active]:shadow-none border-none px-5"
                  value="overview"
                >
                  Overview
                </TabsTrigger>
                <TabsTrigger
                  className="rounded data-[state=active]:shadow-none border-none px-5"
                  value="curriculum"
                >
                  Course Curriculum
                </TabsTrigger>
                <TabsTrigger
                  className="rounded data-[state=active]:shadow-none border-none px-5"
                  value="faq"
                >
                  FAQ
                </TabsTrigger>
                <TabsTrigger
                  className="rounded data-[state=active]:shadow-none border-none px-5"
                  value="comments"
                >
                  Comments
                </TabsTrigger>
              </TabsList>
              <TabsContent value="overview">
                <OverviewTabContent course={course} />
              </TabsContent>
              <TabsContent value="curriculum">
                <CurriculumTabContent course={course} />
              </TabsContent>
              <TabsContent value="faq">
                <FaqTabContent />
              </TabsContent>
              <TabsContent value="comments">
                <CommentsTabContent courseId={courseId} />
              </TabsContent>
            </Tabs>
          </div>
        </div>
        <div className="lg:col-span-2 col-span-7 border-l">
          <CourseRequirements course={course} />
          <Recommendation />
        </div>
      </div>
    </React.Fragment>
  );
}
