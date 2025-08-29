import { Course } from "@/types/course";
import { useRouter } from "next/navigation";
import CourseCard from "./course-card";
import { EmptyState } from "./empty-state";
import { LoadingOverlay } from "./loading-overlay";

interface CourseGridProps {
  courses: Course[];
  onFavoriteToggle: (courseId: string) => void;
  isLoading?: boolean;
  error?: Error | null;
  emptyStateVariant?: "courses" | "favorites" | "search" | "enrolled";
  className?: string;
  activeTab?: string;
}

export function CourseGrid({
  courses,
  onFavoriteToggle,
  isLoading = false,
  error = null,
  emptyStateVariant = "courses",
  className = "",
  activeTab = "all-available",
}: CourseGridProps) {
  const router = useRouter();

  if (isLoading) {
    return (
      <div className={`relative ${className}`}>
        <LoadingOverlay
          isLoading={true}
          message="Loading courses..."
          size="lg"
        />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {/* Skeleton loading state */}
          {Array.from({ length: 8 }).map((_, index) => (
            <div key={index} className="animate-pulse">
              <div className="bg-gray-200 rounded-xl h-48 mb-2"></div>
              <div className="bg-gray-200 h-4 rounded mb-2"></div>
              <div className="bg-gray-200 h-3 rounded w-3/4"></div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`text-center py-12 ${className}`}>
        <div className="max-w-md mx-auto">
          <div className="text-red-400 mb-4">
            <svg
              className="mx-auto h-12 w-12"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Error loading courses
          </h3>
          <p className="text-gray-500 mb-4">
            {error?.message ||
              "Failed to load courses. Please check your connection and try again."}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (courses.length === 0) {
    return <EmptyState variant={emptyStateVariant} className={className} />;
  }

  return (
    <div
      className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 ${className}`}
    >
      {courses.map((course) => (
        <CourseCard
          key={`${course.courseId}-${course.title}`}
          course={course}
          onFavoriteToggle={onFavoriteToggle}
          activeTab={activeTab}
          onClick={(courseId) => {
            router.push(`/courses/overview/${courseId}`);
          }}
        />
      ))}
    </div>
  );
}
