"use client";

import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, BookOpen } from "lucide-react";
import { InstructorDashboardCourse } from "@/types/instructor-dashboard";
import { useRouter } from "next/navigation";
import React from "react";

interface AssignedCoursesSectionProps {
  courses?: InstructorDashboardCourse[];
  isLoading?: boolean;
}

function AssignedCourseCard({
  course,
  onCourseClick,
}: {
  course: InstructorDashboardCourse;
  onCourseClick: (courseId: string) => void;
}) {
  const [imageError, setImageError] = React.useState(false);
  const showImage = course.imageUrl && !imageError;

  return (
    <Card
      className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer"
      onClick={() => onCourseClick(course.courseId)}
    >
      <CardContent className="p-0">
        {/* Course Image from API or placeholder */}
        <div className="relative h-48 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 flex items-center justify-center overflow-hidden">
          {showImage ? (
            <img
              src={course.imageUrl!}
              alt={course.title || "Course"}
              className="w-full h-full object-cover"
              onError={() => setImageError(true)}
            />
          ) : (
            <BookOpen className="w-16 h-16 text-blue-500 dark:text-blue-400 opacity-50" />
          )}
        </div>

        {/* Course Details */}
        <div className="p-4">
          <h4 className="font-semibold text-foreground mb-2 text-sm leading-tight line-clamp-2">
            {course.title || "Untitled Course"}
          </h4>
          {course.description && (
            <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
              {course.description}
            </p>
          )}
          {(course.modulesCount != null || course.lessonsCount != null || course.duration != null) && (
            <p className="text-xs text-muted-foreground mb-3">
              {[
                course.modulesCount != null && `${course.modulesCount} Module${course.modulesCount !== 1 ? "s" : ""}`,
                course.lessonsCount != null && `${course.lessonsCount} Lesson${course.lessonsCount !== 1 ? "s" : ""}`,
                course.duration != null && `${course.duration}h`,
              ].filter(Boolean).join(" • ")}
            </p>
          )}
          <button className="flex items-center gap-1 text-blue-600 dark:text-blue-400 text-sm font-medium hover:text-blue-700 dark:hover:text-blue-300">
            View Course
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </CardContent>
    </Card>
  );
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
          <AssignedCourseCard
            key={course.courseId}
            course={course}
            onCourseClick={handleCourseClick}
          />
        ))}
      </div>
    </div>
  );
}
