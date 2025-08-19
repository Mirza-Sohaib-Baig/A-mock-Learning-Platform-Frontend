import { CoursesApiService } from "@/services/courses-api";
import { useQuery } from "@tanstack/react-query";

// Hook for fetching courses with optional search
export function useCourses(search?: string) {
  return useQuery({
    queryKey: ["courses", search],
    queryFn: () => CoursesApiService.getCourses({ search }),
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Hook for fetching a specific course by ID
export function useCourse(id: string) {
  return useQuery({
    queryKey: ["course", id],
    queryFn: () => CoursesApiService.getCourseById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes
  });
}
