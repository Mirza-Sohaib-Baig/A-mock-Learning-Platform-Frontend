"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, BookOpen } from "lucide-react";
import { InstructorDashboardCourse } from "@/types/instructor-dashboard";
import { useRouter } from "next/navigation";

interface AssignedCoursesSectionProps {
  courses?: InstructorDashboardCourse[];
  isLoading?: boolean;
}

export function AssignedCoursesSection({ courses = [], isLoading }: AssignedCoursesSectionProps) {
  const router = useRouter();

  // Handle course click - navigate to course detail page
  const handleCourseClick = (courseId: string) => {
    router.push(`/instructor/courses/${courseId}`);
  };

  // Loading state
  if (isLoading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-3 lg:mb-4">
          <h3 className="text-lg lg:text-xl font-semibold text-foreground">
            Assigned Courses
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="overflow-hidden animate-pulse">
              <CardContent className="p-0">
                <div className="h-48 bg-gray-200 dark:bg-gray-700"></div>
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
                  <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  // Empty state
  if (!courses || courses.length === 0) {
    return (
      <div>
        <div className="flex items-center justify-between mb-3 lg:mb-4">
          <h3 className="text-lg lg:text-xl font-semibold text-foreground">
            Assigned Courses
          </h3>
          <a
            href="/instructor/courses"
            className="text-muted-foreground text-sm font-medium hover:underline"
          >
            View All
          </a>
        </div>
        <div className="text-center py-8 text-muted-foreground">
          <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p>No courses assigned yet</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3 lg:mb-4">
        <h3 className="text-lg lg:text-xl font-semibold text-foreground">
          Assigned Courses
        </h3>
        <a
          href="/instructor/courses"
          className="text-muted-foreground text-sm font-medium hover:underline"
        >
          View All
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        {courses.slice(0, 6).map((course) => (
          <Card
            key={course.courseId}
            className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
            onClick={() => handleCourseClick(course.courseId)}
          >
            <CardContent className="p-0">
              {/* Course Image/Icon Area */}
              <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 flex items-center justify-center">
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="w-16 h-16 text-blue-500 dark:text-blue-400 opacity-50" />
                </div>
              </div>

              {/* Course Details */}
              <div className="p-4">
                <h4 className="font-semibold text-foreground mb-2 text-sm leading-tight line-clamp-2">
                  {course.title || "Untitled Course"}
                </h4>
                
                {course.description && (
                  <p className="text-xs text-muted-foreground mb-3 line-clamp-2">
                    {course.description}
                  </p>
                )}

                {/* View Course Button */}
                <button className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-sm font-medium hover:text-blue-700 dark:hover:text-blue-300">
                  View Course
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
