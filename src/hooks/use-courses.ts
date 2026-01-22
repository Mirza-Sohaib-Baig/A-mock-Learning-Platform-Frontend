import { createCourse, deleteCourse, getCourseById, getCourses, getCoursesList, updateCourse } from "@/services/courses-api";
import { Course, CourseFilters } from "@/types/course";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function useCourses(filters: CourseFilters & { page: number; limit: number }) {
  return useQuery({
    queryKey: ["courses", filters],
    queryFn: () => getCourses(filters),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}

export function useCoursesList(organizationId?: string) {
  console.log("useCoursesList hook called with organizationId:", organizationId);
  
  // Use getCoursesList which calls /courses/list endpoint
  // NOTE: The backend /courses/list endpoint should return all courses for the user's organization,
  // including courses created by super admins for that organization. If super admin created courses
  // are not appearing, the backend filtering logic needs to be updated.
  const result = useQuery({
    queryKey: ["courses-list", organizationId],
    queryFn: () => getCoursesList(organizationId),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
  console.log("useCoursesList result:", result);
  return result;
}

export function useCourseById(id: string) {
  const queryClient = useQueryClient();

  const {
    data: courseResponse,
    isLoading: loading,
    error,
  } = useQuery({
    queryKey: ["course", id],
    queryFn: () => getCourseById(id),
    enabled: !!id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const updateCourseMutation = useMutation({
    mutationFn: (data: Partial<Course>) => updateCourse(id, data),
    onSuccess: () => {
      toast.success("Course updated successfully");
      queryClient.invalidateQueries({ queryKey: ["course", id] });
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error) => {
      console.error("Failed to update course:", error);
      toast.error("Failed to update course. Please try again.");
    },
  });

  return {
    course: courseResponse?.data,
    loading,
    error,
    updateCourse: updateCourseMutation.mutate,
    isUpdating: updateCourseMutation.isPending,
  };
}

export function useCreateCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createCourse,
    onSuccess: () => {
      toast.success("Course created successfully");
      queryClient.invalidateQueries({ queryKey: ["courses"] });
      queryClient.invalidateQueries({ queryKey: ["courses-list"] }); // Also invalidate the list query for dropdowns
    },
    onError: (error) => {
      console.error("Failed to create course:", error);
      toast.error("Failed to create course. Please try again.");
    },
  });
}

export function useDeleteCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteCourse,
    onSuccess: () => {
      toast.success("Course deleted successfully");
      // Invalidate all courses queries to force refresh
      queryClient.invalidateQueries({ queryKey: ["courses"] });
    },
    onError: (error: any) => {
      console.error("Failed to delete course:", error);
      if (error?.response?.status === 404) {
        toast.error("Course not found or already deleted");
      } else {
        toast.error("Failed to delete course. Please try again.");
      }
    },
  });
} 