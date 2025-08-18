import { LearnerCoursesApiService } from "@/services/learner-courses-api";
import { useQuery } from "@tanstack/react-query";

// Hook for fetching learner's enrolled courses with optional search
export function useLearnerCourses(search?: string) {
  return useQuery({
    queryKey: ["learner-courses", search],
    queryFn: () => LearnerCoursesApiService.getEnrolledCourses({ search }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 403 (not enrolled) or 401 (unauthorized)
      if (error?.response?.status === 403 || error?.response?.status === 401) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

// Hook for fetching detailed information about a specific enrolled course
export function useLearnerCourse(courseId: string) {
  return useQuery({
    queryKey: ["learner-course", courseId],
    queryFn: () => LearnerCoursesApiService.getCourseDetails(courseId),
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
    retry: (failureCount, error: any) => {
      // Don't retry on 403 (not enrolled) or 401 (unauthorized) or 404 (not found)
      if (
        error?.response?.status === 403 ||
        error?.response?.status === 401 ||
        error?.response?.status === 404
      ) {
        return false;
      }
      return failureCount < 3;
    },
  });
}

