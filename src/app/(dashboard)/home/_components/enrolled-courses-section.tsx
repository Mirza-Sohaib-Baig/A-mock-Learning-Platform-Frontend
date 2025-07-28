import { Button } from "@/components/ui/button";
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
  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold">Enrolled Courses</h3>
        <Button variant="ghost" className="text-blue-600">
          View All
        </Button>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {courses.length > 0 ? (
          courses.map((course) => (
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
          <div className="col-span-3 text-center py-8 text-gray-500">
            No enrolled courses yet. Start exploring our course catalog!
          </div>
        )}
      </div>
    </div>
  );
}
