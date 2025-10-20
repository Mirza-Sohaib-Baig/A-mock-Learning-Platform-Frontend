import {
  transformLearnerCourse,
  useFavoriteCourses,
  useLearnerCourses,
  useToggleFavorite,
} from "@/hooks/use-learner-courses";
import { Course } from "@/types/course";
import { PaginationInfo } from "@/types/user";
import { useMemo } from "react";

interface UseCourseManagementProps {
  activeTab: string;
  search: string;
  getActiveTabApiValue: () => string;
  pagination: PaginationInfo;
}

interface CourseManagementState {
  courses: Course[];
  favoriteCourses: Course[];
  isLoading: boolean;
  error: Error | null;
  isTabLoading: boolean;
  handleFavoriteToggle: (courseId: string) => Promise<void>;
  refetchCourses: () => void;
  pagination: {
    currentPage: number;
    totalPages: number;
    totalEntries: number;
    entriesPerPage: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export function useCourseManagement({
  activeTab,
  search,
  getActiveTabApiValue,
  pagination,
}: UseCourseManagementProps): CourseManagementState {
  // Get the API tab value for the current active tab
  const apiTabValue = getActiveTabApiValue();

  // Fetch courses from API based on active tab
  const {
    data: coursesResponse,
    isLoading,
    error,
    refetch: refetchCourses,
  } = useLearnerCourses(
    {
      tab: apiTabValue as "all-available" | "popular" | "favorites" | undefined,
      page: pagination.currentPage,
      limit: pagination.entriesPerPage,
      search: search || undefined,
      ...(apiTabValue === "popular" && {
        sortBy: "enrollmentCount",
        sortOrder: "DESC",
      }),
    },
    apiTabValue
  );

  // Fetch favorite courses when on favorites tab
  const {
    data: favoriteCoursesResponse,
    isLoading: isLoadingFavorites,
    error: favoritesError,
  } = useFavoriteCourses(
    activeTab === "favorites"
      ? {
          tab: "favorites",
          page: pagination.currentPage,
          limit: pagination.entriesPerPage,
          search: search || undefined,
        }
      : undefined
  );

  // Note: Enrolled courses are now handled by the main useLearnerCourses hook
  // with tab="enrolled" parameter, so no separate hook is needed

  // Toggle favorite mutation
  const toggleFavoriteMutation = useToggleFavorite();

  // Transform API courses to display format
  const courses = useMemo(() => {
    const apiCourses = coursesResponse?.courses || [];
    return apiCourses
      .filter((course) => {
        // Skip courses without valid courseId
        if (!course?.courseId) {
          console.warn("Skipping course without courseId:", course);
          return false;
        }
        return true;
      })
      .map((course, index) => {
        try {
          return transformLearnerCourse(course);
        } catch (error) {
          console.error(
            `Error transforming course at index ${index}:`,
            error,
            course
          );
          // Skip courses that can't be transformed properly
          return null;
        }
      })
      .filter((course): course is Course => course !== null);
  }, [coursesResponse]);

  // Transform favorite courses
  const favoriteCourses = useMemo(() => {
    const apiFavoriteCourses = favoriteCoursesResponse?.courses || [];
    return apiFavoriteCourses.map(transformLearnerCourse);
  }, [favoriteCoursesResponse]);

  // Note: Enrolled courses are now handled by the main API with tab="enrolled"

  // Handle favorite toggle
  const handleFavoriteToggle = async (courseId: string) => {
    try {
      await toggleFavoriteMutation.mutateAsync({ courseId });
      // The mutation will automatically invalidate queries and update the UI
    } catch (error) {
      console.error("Error toggling favorite:", error);
    }
  };

  // Show loading state when switching tabs
  const isTabLoading =
    (isLoading && coursesResponse) ||
    (activeTab === "favorites" && isLoadingFavorites);

  // Extract pagination information from API response
  const paginationData = useMemo(() => {
    const responseData =
      activeTab === "favorites" ? favoriteCoursesResponse : coursesResponse;
    return {
      currentPage: responseData?.page || pagination.currentPage,
      totalPages: responseData?.totalPages || 1,
      totalEntries: responseData?.total || 0,
      entriesPerPage: responseData?.limit || pagination.entriesPerPage,
      hasNextPage: responseData?.hasNextPage || false,
      hasPrevPage: responseData?.hasPrevPage || false,
    };
  }, [coursesResponse, favoriteCoursesResponse, activeTab, pagination]);

  // Get the appropriate courses based on active tab
  const getDisplayCourses = () => {
    if (activeTab === "favorites") {
      return favoriteCourses;
    }
    // For enrolled tab, use the main courses API response
    return courses;
  };

  return {
    courses: getDisplayCourses(),
    favoriteCourses,
    isLoading,
    error: error || favoritesError,
    isTabLoading,
    handleFavoriteToggle,
    refetchCourses,
    pagination: paginationData,
  };
}
