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
  getActiveTabApiValue: () => string;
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
  getActiveTabApiValue,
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
      tab: apiTabValue as "all-available" | "enrolled" | "popular" | "top-rated" | "favorites" | undefined,
      limit: 20,
      search: search || undefined,
      ...(apiTabValue === "popular" && {
        sortBy: "enrollmentCount",
        sortOrder: "DESC",
      }),
      ...(apiTabValue === "top-rated" && { 
        sortBy: "rating", 
        sortOrder: "DESC" 
      }),
      ...(apiTabValue === "enrolled" && { 
        sortBy: "dateCreated", 
        sortOrder: "DESC" 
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
        limit: 20,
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
          enrolledUsers: course?.popularity?.enrollmentCount || 0,
          pendingComments: 0,
          rating: course?.rating?.averageRating || 0,
          reviews: course?.rating?.ratingCount || 0,
          lessons: Math.ceil((course?.duration || 60) / 60), // Estimate lessons based on duration
          hours: Math.round((course?.duration || 60) / 60), // Convert minutes to hours
          category: course?.level || "General",
          image: course?.imageUrl,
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