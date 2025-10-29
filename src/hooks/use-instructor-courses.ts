import {
  createCourse,
  deleteCourse,
  getCourseById,
  getCourseOutline,
  getCourseProgress,
  getCourses,
  getInstructorCourses,
  getMyCourses,
  partialUpdateCourse,
  updateCourse,
} from "@/services/instructor-courses-api";
import { Course, CourseFilters } from "@/types/course";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Hook for getting all courses (admin/instructor view)
export function useCourses(filters: CourseFilters & { page: number; limit: number; sortOrder?: "ASC" | "DESC" }) {
  return useQuery({
    queryKey: ["courses", filters],
    queryFn: () => getCourses(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook for getting instructor's courses by instructor ID
export function useInstructorCourses(
  instructorId: string,
  filters: CourseFilters & { page: number; limit: number; sortOrder?: "ASC" | "DESC" }
) {
  return useQuery({
    queryKey: ["instructor-courses", instructorId, filters],
    queryFn: () => getInstructorCourses(instructorId, filters),
    enabled: !!instructorId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook for getting authenticated instructor's courses
export function useMyCourses(filters: CourseFilters & { page: number; limit: number; sortOrder?: "ASC" | "DESC" }) {
  return useQuery({
    queryKey: ["my-courses", filters],
    queryFn: () => getMyCourses(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook for getting a single course by ID
export function useCourseById(courseId: string) {
  return useQuery({
    queryKey: ["course", courseId],
    queryFn: () => getCourseById(courseId),
    enabled: !!courseId,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

// Hook for getting course outline
export function useCourseOutline(courseId: string) {
  return useQuery({
    queryKey: ["course-outline", courseId],
    queryFn: () => getCourseOutline(courseId),
    enabled: !!courseId,
    staleTime: 10 * 60 * 1000, // 10 minutes
  });
}

// Hook for getting course progress
export function useCourseProgress(courseId: string) {
  return useQuery({
    queryKey: ["course-progress", courseId],
    queryFn: () => getCourseProgress(courseId),
    enabled: !!courseId,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Hook for creating a course
export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCourse,
    onSuccess: (data) => {
      toast.success("Course created successfully");
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["my-courses"] });
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to create course");
    },
  });
}

// Hook for updating a course
export function useUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => updateCourse(id, payload),
    onSuccess: (data, variables) => {
      toast.success("Course updated successfully");
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["my-courses"] });
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
      queryClient.invalidateQueries({ queryKey: ["course", variables.id] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update course");
    },
  });
}

// Hook for partial update of a course
export function usePartialUpdateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: any }) => partialUpdateCourse(id, payload),
    onSuccess: (data, variables) => {
      toast.success("Course updated successfully");
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["my-courses"] });
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
      queryClient.invalidateQueries({ queryKey: ["course", variables.id] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to update course");
    },
  });
}

// Hook for deleting a course
export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCourse,
    onSuccess: () => {
      toast.success("Course deleted successfully");
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["my-courses"] });
      queryClient.invalidateQueries({ queryKey: ["instructor-courses"] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || "Failed to delete course");
    },
  });
}


