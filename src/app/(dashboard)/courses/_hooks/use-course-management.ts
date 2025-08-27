import {
    transformLearnerCourse,
    useFavoriteCourses,
    useLearnerCourses,
    useToggleFavorite,
} from '@/hooks/use-learner-courses';
import { Course } from '@/types/course';
import { useMemo } from 'react';

interface UseCourseManagementProps {
  activeTab: string;
  search: string;
}

interface CourseManagementState {
  courses: Course[];
  favoriteCourses: Course[];
  isLoading: boolean;
  error: Error | null;
  isTabLoading: boolean;
  handleFavoriteToggle: (courseId: string) => Promise<void>;
  refetchCourses: () => void;
}

export function useCourseManagement({
  activeTab,
  search,
}: UseCourseManagementProps): CourseManagementState {
  // Fetch courses from API based on active tab
  const {
    data: coursesResponse,
    isLoading,
    error,
    refetch: refetchCourses,
  } = useLearnerCourses(
    {
      limit: 100,
      ...(activeTab === "popular" && {
        sortBy: "dateCreated",
        sortOrder: "DESC",
      }),
      ...(activeTab === "top" && { sortBy: "dateCreated", sortOrder: "DESC" }),
    },
    activeTab
  );

  // Fetch favorite courses when on favorites tab
  const {
    data: favoriteCoursesResponse,
    isLoading: isLoadingFavorites,
    error: favoritesError,
  } = useFavoriteCourses(
    activeTab === "favorites"
      ? {
        limit: 100,
        search: search || undefined,
      }
      : undefined
  );

  // Toggle favorite mutation
  const toggleFavoriteMutation = useToggleFavorite();

  // Transform API courses to display format
  const courses = useMemo(() => {
    const apiCourses = coursesResponse?.courses || [];
    return apiCourses.map((course, index) => {
      try {
        return transformLearnerCourse(course);
      } catch (error) {
        console.error(
          `Error transforming course at index ${index}:`,
          error,
          course
        );
        // Return a fallback course object
        return {
          courseId: `fallback-${index}`,
          title: course?.title || `Course ${index + 1}`,
          description: course?.description || "No description available",
          instructor: {
            userId: `fallback-instructor-${index}`,
            firstName: course?.instructor?.firstName || "Unknown",
            lastName: course?.instructor?.lastName || "Instructor",
            email: course?.instructor?.email,
          },
          enrolledUsers: 0,
          pendingComments: 0,
          rating: 0,
          reviews: 0,
          lessons: 1,
          hours: 1,
          category: "General",
          image: undefined,
          isFavorite: course?.isFavorited ?? false,
        } as Course;
      }
    });
  }, [coursesResponse]);

  // Transform favorite courses
  const favoriteCourses = useMemo(() => {
    const apiFavoriteCourses = favoriteCoursesResponse?.courses || [];
    return apiFavoriteCourses.map(transformLearnerCourse);
  }, [favoriteCoursesResponse]);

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

  return {
    courses,
    favoriteCourses,
    isLoading,
    error: error || favoritesError,
    isTabLoading,
    handleFavoriteToggle,
    refetchCourses,
  };
} 