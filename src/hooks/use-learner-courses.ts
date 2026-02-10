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
  // Recommendations keys
  recommendations: () => [...learnerCourseKeys.all, 'recommendations'] as const,
  recommendationsList: (params: { limit?: number; excludeCourseId?: string }) => [...learnerCourseKeys.recommendations(), params] as const,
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

// Hook for fetching course recommendations
export function useCourseRecommendations(params: { limit?: number; excludeCourseId?: string } = {}) {
  return useQuery({
    queryKey: learnerCourseKeys.recommendationsList(params),
    queryFn: () => learnerCoursesApi.getRecommendations(params),
    staleTime: 10 * 60 * 1000, // 10 minutes - recommendations can be cached longer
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
      // Invalidate ALL relevant queries to ensure UI consistency

      // 1. Invalidate favorite status for this specific course
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.favoriteStatus(variables.courseId)
      });

      // 2. Invalidate ALL favorite courses lists (with any parameters)
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.favorites()
      });

      // 3. Invalidate ALL main course lists (with any parameters and tabs)
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.lists()
      });

      // 4. Invalidate specific course detail if it exists
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.detail(variables.courseId)
      });

      // 5. Invalidate instructor courses (in case this course appears in instructor lists)
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.all
      });

      // 6. Invalidate recommendations (favorites change might affect recommendations)
      queryClient.invalidateQueries({
        queryKey: learnerCourseKeys.recommendations()
      });
    },
    onError: (error) => {
      console.error('Error toggling favorite:', error);
    },
  });
}

// Utility function to transform API course to display course
export function transformLearnerCourse(apiCourse: LearnerCourse): Course {
  // Ensure we have a valid courseId
  if (!apiCourse.courseId) {
    console.error("Course missing courseId:", apiCourse);
    throw new Error("Course data is missing required courseId field");
  }
  
  const instructor = apiCourse.instructor && typeof apiCourse.instructor === "object" ? apiCourse.instructor : {};
  return {
    courseId: apiCourse.courseId, // Keep the original courseId from backend
    title: apiCourse.title,
    description: apiCourse.description,
    instructor: {
      userId: instructor.userId ?? "",
      firstName: instructor.firstName ?? "",
      lastName: instructor.lastName ?? "",
      email: instructor.email ?? "",
    },
    enrolledUsers: apiCourse.popularity?.enrollmentCount || 0, // Use popularity data if available
    pendingComments: 0, // Not provided by API yet
    rating: apiCourse.rating?.averageRating || 0, // Use rating data if available
    reviews: apiCourse.rating?.ratingCount || 0, // Use rating count if available
    lessons: Math.ceil((apiCourse.duration || 60) / 60), // Estimate lessons based on duration
    hours: Math.round((apiCourse.duration || 60) / 60), // Convert minutes to hours
    category: apiCourse.level, // Use level as category for now
    // Use imageUrl from API (full SAS URL when backend resolves; fallback used when null or load error)
    image: apiCourse.imageUrl ?? undefined,
    // Favorite status - use backend flag if available, otherwise default to false
    isFavorite: apiCourse.isFavorited ?? false,
    // Additional backend fields
    duration: apiCourse.duration,
    level: apiCourse.level,
    language: apiCourse.language,
    deliveryMode: apiCourse.deliveryMode,
    bucketUrl: apiCourse.bucketUrl,
    githubRepoUrl: apiCourse.githubRepoUrl,
    imageUrl: apiCourse.imageUrl,
    dateCreated: apiCourse.dateCreated,
    updatedAt: apiCourse.updatedAt,
  };
}