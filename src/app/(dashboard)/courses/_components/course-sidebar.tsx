import { Course } from "@/types/course";
import CourseCard from "./course-card";
import { LoadingOverlay } from "./loading-overlay";

interface LiveSession {
  id: string;
  name: string;
  date: string;
}

interface CourseSidebarProps {
  liveSessions: LiveSession[];
  recommendedCourses: Course[];
  onFavoriteToggle: (courseId: string) => void;
  isLoading?: boolean;
  isLoadingRecommendations?: boolean;
  className?: string;
}

export function CourseSidebar({
  liveSessions,
  recommendedCourses,
  onFavoriteToggle,
  isLoading = false,
  isLoadingRecommendations = false,
  className = "",
}: CourseSidebarProps) {
  return (
    <aside
      className={`w-full max-w-[380px] bg-white border-l border-gray-200 px-8 py-8 flex flex-col gap-8 relative ${className}`}
    >
      <LoadingOverlay
        isLoading={isLoading}
        message="Loading..."
        size="md"
        className="z-10"
      />

      {/* Upcoming Live Sessions */}
      <div>
        <div className="font-bold text-[18px] mb-3">Upcoming Live Sessions</div>
        <div className="bg-[#f6f7f9] rounded-xl p-5">
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-gray-500 text-sm">Loading sessions...</p>
            </div>
          ) : (
            <table className="w-full text-[14px]">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left font-semibold text-gray-500 pb-2">
                    Name
                  </th>
                  <th className="text-right font-semibold text-gray-500 pb-2">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody>
                {liveSessions.map((session) => (
                  <tr key={session.id}>
                    <td className="py-1 font-semibold text-gray-800">
                      {session.name}
                    </td>
                    <td className="py-1 text-right font-semibold text-gray-900">
                      {session.date}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* You may also like */}
      <div>
        <div className="font-bold text-[18px] mb-3">You may also like</div>
        <div className="w-full">
          {isLoadingRecommendations ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600 mx-auto mb-2"></div>
              <p className="text-gray-500 text-sm">
                Loading recommendations...
              </p>
            </div>
          ) : recommendedCourses.length > 0 ? (
            <div className="space-y-4">
              {recommendedCourses.map((course) => (
                <CourseCard
                  key={`${course.courseId}-${course.title}`}
                  course={course}
                  onFavoriteToggle={onFavoriteToggle}
                  variant="recommendation"
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p className="text-gray-500 text-sm">
                No recommendations available
              </p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
