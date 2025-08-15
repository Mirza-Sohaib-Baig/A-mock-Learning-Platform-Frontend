import { learnerCoursesApi } from "@/services/learner-courses-api";
import type { LearnerCourse, LearnerCoursesQueryParams } from "@/types/course";
import { useQuery } from "@tanstack/react-query";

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

// Utility function to transform API course to display course
export function transformLearnerCourse(apiCourse: LearnerCourse) {
  return {
    id: apiCourse.courseId,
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
    // Additional API fields
    level: apiCourse.level,
    language: apiCourse.language,
    deliveryMode: apiCourse.deliveryMode,
    dateCreated: apiCourse.dateCreated,
    updatedAt: apiCourse.updatedAt,
  };
} 