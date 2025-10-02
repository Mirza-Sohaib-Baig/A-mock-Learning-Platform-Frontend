import { useDashboardOverview } from "@/hooks/use-learner-dashboard";
import { Clock, Heart, Loader2 } from "lucide-react";

interface OverviewCardsProps {
  enrolledCoursesCount?: number; // Make optional since we'll get from API
}

export function OverviewCards({ enrolledCoursesCount: propCount }: OverviewCardsProps) {
  // Fetch overview data from API
  const { data: overview, isLoading, error } = useDashboardOverview();

  // Use API data or fallback to prop data
  const ongoingCount = overview?.ongoingCourses ?? propCount ?? 0;
  const certificatesCount = overview?.certificatesEarned ?? 2;
  const completedCount = overview?.completedCourses ?? 3;

  return (
    <div>
      <h3 className="text-lg lg:text-xl font-semibold mb-3 lg:mb-4">
        Overview
      </h3>
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
          <span className="ml-2 text-sm text-gray-500">Loading overview...</span>
        </div>
      )}
      {error && (
        <div className="text-center py-4 text-gray-500">
          <p className="text-sm">Failed to load overview data</p>
          <p className="text-xs mt-1">Using sample data</p>
        </div>
      )}
      {!isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 lg:gap-4">
          {/* Ongoing */}
          <div className="flex items-center bg-blue-50 rounded-xl p-3 lg:p-4">
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-blue-700 rounded-lg mr-3 lg:mr-4">
              <Clock className="w-4 h-4 lg:w-5 lg:h-5 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-gray-500">Ongoing</span>
              <span className="text-base lg:text-lg font-bold">
                {ongoingCount} Courses
              </span>
            </div>
          </div>

          {/* Certificate */}
          <div className="flex items-center bg-orange-50 rounded-xl p-3 lg:p-4">
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-orange-500 rounded-lg mr-3 lg:mr-4">
              <Heart className="w-4 h-4 lg:w-6 lg:h-6 text-white" />
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-gray-500">
                Certificate
              </span>
              <span className="text-base lg:text-lg font-bold">{certificatesCount} Course</span>
            </div>
          </div>

          {/* Completed */}
          <div className="flex items-center bg-green-50 rounded-xl p-3 lg:p-4">
            <div className="flex items-center justify-center w-8 h-8 lg:w-10 lg:h-10 bg-green-600 rounded-lg mr-3 lg:mr-4">
              <svg
                className="w-4 h-4 lg:w-5 lg:h-5 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            </div>
            <div className="flex flex-col text-left">
              <span className="text-xs lg:text-sm text-gray-500">Completed</span>
              <span className="text-base lg:text-lg font-bold">{completedCount} Course</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
