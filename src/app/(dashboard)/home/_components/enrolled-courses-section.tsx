import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import { CourseCard } from "./course-card";

interface Course {
  id: string;
  name: string;
  description: string;
  instructor: string;
  enrolledUsers: number;
  pendingComments: number;
  progress?: number;
  lastAccessed?: string;
  image?: string;
  level?: string;
  duration?: number;
}

interface EnrolledCoursesSectionProps {
  courses: Course[];
  onCourseClick: (courseId: string) => void;
}

export function EnrolledCoursesSection({
  courses,
  onCourseClick,
}: EnrolledCoursesSectionProps) {
  const [isLargeScreen, setIsLargeScreen] = useState(false);

  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 1540);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  return (
    <div>
      <div className="flex items-center justify-between mb-3 lg:mb-4">
        <h3 className="text-lg lg:text-xl font-semibold">Enrolled Courses</h3>
        <Button variant="ghost" className="text-blue-600 text-sm">
          View All
        </Button>
      </div>
      <div
        className={`grid gap-3 lg:gap-4 ${
          isLargeScreen ? "grid-cols-3" : "grid-cols-2"
        }`}
      >
        {courses.length > 0 ? (
          courses
            .slice(0, isLargeScreen ? 9 : 4)
            .map((course) => (
              <CourseCard
                key={course.id}
                course={course}
                onClick={onCourseClick}
                showProgress={true}
                showLastAccessed={true}
                className="w-full"
              />
            ))
        ) : (
          <div
            className={`${
              isLargeScreen ? "col-span-3" : "col-span-2"
            } text-center py-6 lg:py-8 text-gray-500`}
          >
            No enrolled courses yet. Start exploring our course catalog!
          </div>
        )}
      </div>
    </div>
  );
}
