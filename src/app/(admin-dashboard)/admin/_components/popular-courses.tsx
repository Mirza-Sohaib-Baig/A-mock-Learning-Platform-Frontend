import { StarIcon } from "@/components/icons";
import { PopularCourse } from "@/types/admin-dashboard";
import Image from "next/image";

interface PopularCoursesProps {
  courses: PopularCourse[];
}

// Placeholder image for courses without images
const PLACEHOLDER_IMAGE = "/images/course-fallback-books.png";

function CourseCard({ course }: { course: PopularCourse }) {
  return (
    <div className="w-full p-3 rounded-lg border border-gray-200 dark:border-border bg-white/50 dark:bg-card/50 backdrop-blur-sm hover:bg-white/80 dark:hover:bg-card/80 transition-colors">
      <div className="flex gap-3">
        <div className="w-16 h-12 rounded bg-gray-200 dark:bg-muted overflow-hidden flex-shrink-0">
          <Image
            className="w-full h-full object-cover"
            src={PLACEHOLDER_IMAGE}
            alt={course.courseName}
            width={64}
            height={48}
            onError={(e) => {
              // Fallback to a simple colored div if placeholder image also fails
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const parent = target.parentElement;
              if (parent) {
                parent.innerHTML = `
                  <div class="w-full h-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                    <span class="text-white text-xs font-bold">${course.courseName.charAt(0).toUpperCase()}</span>
                  </div>
                `;
              }
            }}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-xs text-black dark:text-foreground truncate mb-1">
            {course.courseName}
          </h3>
          <div className="flex items-center justify-between">
            <p className="text-xs text-gray-600 dark:text-muted-foreground">
              {course.learnersEnrolled} {course.learnersEnrolled === 1 ? 'learner' : 'learners'}
            </p>
            <div className="flex items-center gap-1">
              <StarIcon size={10} />
              <span className="text-xs text-gray-700 dark:text-foreground/80 font-medium">
                Popular
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function PopularCourses({ courses }: PopularCoursesProps) {
  return (
    <div className="w-full h-full flex flex-col">
      <h2 className="text-black dark:text-foreground font-semibold text-sm mb-4">Popular Courses</h2>

      <div className="space-y-3 flex-1 overflow-y-auto">
        {courses.length > 0 ? (
          courses.map((course, index) => (
            <CourseCard key={`${course.courseName}-${index}`} course={course} />
          ))
        ) : (
          <div className="text-center text-gray-500 dark:text-muted-foreground text-sm py-8">
            No popular courses found
          </div>
        )}
      </div>
    </div>
  );
}
