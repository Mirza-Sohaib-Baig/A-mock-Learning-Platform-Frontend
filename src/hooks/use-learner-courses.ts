import { learnerCoursesApi } from "@/services/learner-courses-api";
import type { Course, FavoriteMetadata, LearnerCourse, LearnerCoursesQueryParams } from "@/types/course";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

// Query Keys
export const learnerCourseKeys = {
  all: ['learner-courses'] as const,
  lists: () => [...learnerCourseKeys.all, 'list'] as const,
  list: (params: LearnerCoursesQueryParams) => [...learnerCourseKeys.lists(), params] as const,
  details: () => [...learnerCourseKeys.all, 'detail'] as const,
  detail: (id: string) => [...learnerCourseKeys.details(), id] as const,
  statistics: () => [...learnerCourseKeys.all, 'stats'] as const,
  instructor: (instructorId: string) => [...learnerCourseKeys.all, 'instructor', instructorId] as const,
  instructorList: (instructorId: string, params: LearnerCoursesQueryParams) =>
    [...learnerCourseKeys.instructor(instructorId), params] as const,
  // Favorite course keys
  favorites: () => [...learnerCourseKeys.all, 'favorites'] as const,
  favoritesList: (params: LearnerCoursesQueryParams) => [...learnerCourseKeys.favorites(), params] as const,
  favoriteStatus: (courseId: string) => [...learnerCourseKeys.all, 'favorite-status', courseId] as const,
};

// Main hook for fetching courses
export function useLearnerCourses(params: LearnerCoursesQueryParams = {}, activeTab?: string) {
  return useQuery({
    queryKey: [...learnerCourseKeys.list(params), activeTab], // Include activeTab in query key
    queryFn: () => learnerCoursesApi.getCourses(params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
}

// Hook for fetching a single course
export function useLearnerCourse(courseId: string) {
  return useQuery({
    queryKey: learnerCourseKeys.detail(courseId),
    queryFn: () => learnerCoursesApi.getCourse(courseId),
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
}

// Hook for fetching course statistics
export function useCourseStatistics() {
  return useQuery({
    queryKey: learnerCourseKeys.statistics(),
    queryFn: () => learnerCoursesApi.getCourseStatistics(),
    staleTime: 10 * 60 * 1000, // 10 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
}

// Hook for fetching courses by instructor
export function useInstructorCourses(
  instructorId: string,
  params: LearnerCoursesQueryParams = {}
) {
  return useQuery({
    queryKey: learnerCourseKeys.instructorList(instructorId, params),
    queryFn: () => learnerCoursesApi.getCoursesByInstructor(instructorId, params),
    enabled: !!instructorId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
}

// Hook for fetching user's favorite courses
export function useFavoriteCourses(params?: LearnerCoursesQueryParams) {
  return useQuery({
    queryKey: learnerCourseKeys.favoritesList(params || {}),
    queryFn: () => learnerCoursesApi.getFavoriteCourses(params || {}),
    enabled: !!params, // Only run query when params are provided
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
}

// Hook for fetching favorite status of a specific course
export function useFavoriteStatus(courseId: string) {
  return useQuery({
    queryKey: learnerCourseKeys.favoriteStatus(courseId),
    queryFn: () => learnerCoursesApi.getFavoriteStatus(courseId),
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
    retry: 2,
  });
}

// Hook for toggling course favorite status
export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ courseId, metadata }: { courseId: string; metadata?: FavoriteMetadata }) =>
      learnerCoursesApi.toggleFavorite(courseId, metadata),
    onSuccess: (data, variables) => {
      // Invalidate and refetch favorite status for this course
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.favoriteStatus(variables.courseId)
      });

      // Invalidate favorite courses list
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.favorites()
      });

      // Invalidate main courses list to update favorite indicators
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.lists()
      });
    },
    onError: (error) => {
      console.error('Error toggling favorite:', error);
    },
  });
}

// Utility function to transform API course to display course
export function transformLearnerCourse(apiCourse: LearnerCourse): Course {
  return {
    courseId: apiCourse.courseId, // Keep the original courseId from backend
    name: apiCourse.title,
    description: apiCourse.description,
    instructor: `${apiCourse.instructor.firstName} ${apiCourse.instructor.lastName}`,
    enrolledUsers: 0, // Not provided by API yet
    pendingComments: 0, // Not provided by API yet
    rating: 0, // Not provided by API yet
    reviews: 0, // Not provided by API yet
    lessons: Math.ceil(apiCourse.duration / 60), // Estimate lessons based on duration
    hours: Math.round(apiCourse.duration / 60), // Convert minutes to hours
    category: apiCourse.level, // Use level as category for now
    image: apiCourse.imageUrl,
    // Favorite status - use backend flag if available, otherwise default to false
    isFavorite: apiCourse.isFavorited ?? false,
  };
} 