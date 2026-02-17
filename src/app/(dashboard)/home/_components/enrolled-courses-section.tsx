import { Button } from "@/components/ui/button";
import { useEnrolledCourses } from "@/hooks/use-learner-dashboard";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import Link from "next/link";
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
  lessons?: number;
  modules?: number;
  status?: string;
}

interface EnrolledCoursesSectionProps {
  courses?: Course[]; // Make optional since we'll get from API
  onCourseClick: (courseId: string) => void;
}

export function EnrolledCoursesSection({
  courses: propCourses,
  onCourseClick,
}: EnrolledCoursesSectionProps) {
  const [isLargeScreen, setIsLargeScreen] = useState(false);
  
  // Fetch enrolled courses from API
  const { data: apiCourses, isLoading, error } = useEnrolledCourses();

  useEffect(() => {
    const checkScreenSize = () => {
      setIsLargeScreen(window.innerWidth >= 1540);
    };

    checkScreenSize();
    window.addEventListener("resize", checkScreenSize);

    return () => window.removeEventListener("resize", checkScreenSize);
  }, []);

  // Transform API data to component format (lessons, duration, modules dynamic from API)
  const transformedCourses: Course[] = apiCourses?.map((course) => ({
    id: course.courseId,
    name: course.title,
    description: `Progress: ${course.progressPercentage}%`,
    instructor: course.instructorName || 'Instructor',
    enrolledUsers: 0,
    pendingComments: 0,
    progress: course.progressPercentage,
    lastAccessed: course.lastAccessedAt ? new Date(course.lastAccessedAt).toLocaleDateString() : undefined,
    image: course.imageUrl || undefined,
    level: course.level,
    duration: course.duration,
    lessons: course.lessonsCount,
    modules: course.modulesCount,
    status: course.status,
  })) || [];

  // Use API data if available, otherwise use prop data only when API hasn't loaded yet
  const coursesToUse = apiCourses ? transformedCourses : (propCourses || []);

  return (
    <div>
      <div className="flex items-center justify-between mb-3 lg:mb-4">
        <h3 className="text-lg lg:text-xl font-semibold">Enrolled Courses</h3>
        <Button variant="ghost" className="text-blue-600 text-sm" asChild>
          <Link href="/courses">View All</Link>
        </Button>
      </div>
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
          <span className="ml-2 text-sm text-gray-500">Loading enrolled courses...</span>
        </div>
      )}
      
      {error && (
        <div className="text-center py-8 text-gray-500">
          <p className="text-sm">Failed to load enrolled courses</p>
          <p className="text-xs mt-1">Using sample data</p>
        </div>
      )}
      
      {!isLoading && (
        <div
          className={`grid gap-2 lg:gap-3 ${
            isLargeScreen ? "grid-cols-3" : "grid-cols-2"
          }`}
        >
          {coursesToUse.length > 0 ? (
            coursesToUse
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
      )}
    </div>
  );
}
