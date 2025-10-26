import {
  createScheduledCourse,
  deleteScheduledCourse,
  getAllScheduledCourses,
  getScheduledCourse,
  getScheduledCourseByCourseId,
  getScheduledCoursesByInstructor,
  updateScheduledCourse,
} from "@/services/scheduled-courses-api";
import { UpdateScheduledCourseRequest } from "@/types/scheduled-course";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Create a new scheduled course
export function useCreateScheduledCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createScheduledCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scheduled-courses"] });
      toast.success("Instructor-led course scheduled successfully.");
    },
    onError: (error: any) => {
      console.error("Error creating scheduled course:", error);
      toast.error(
        `Failed to create scheduled course: ${
          error.response?.data?.message || error.message || "Please try again."
        }`
      );
    },
  });
}

// Get a specific scheduled course
export function useScheduledCourse(
  scheduledCourseId: string,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: ["scheduled-course", scheduledCourseId],
    queryFn: () => getScheduledCourse(scheduledCourseId),
    enabled: enabled && !!scheduledCourseId,
  });
}

// Get scheduled courses by instructor
export function useScheduledCoursesByInstructor(
  instructorId: string,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: ["scheduled-courses", "instructor", instructorId],
    queryFn: () => getScheduledCoursesByInstructor(instructorId),
    enabled: enabled && !!instructorId,
  });
}

// Get all scheduled courses (admin)
export function useAllScheduledCourses(enabled: boolean = true) {
  return useQuery({
    queryKey: ["scheduled-courses", "all"],
    queryFn: getAllScheduledCourses,
    enabled,
  });
}

// Get scheduled course by courseId
export function useScheduledCourseByCourseId(
  courseId: string,
  enabled: boolean = true
) {
  return useQuery({
    queryKey: ["scheduled-course", "course", courseId],
    queryFn: () => getScheduledCourseByCourseId(courseId),
    enabled: enabled && !!courseId,
  });
}

// Update a scheduled course
export function useUpdateScheduledCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      scheduledCourseId,
      ...payload
    }: UpdateScheduledCourseRequest) =>
      updateScheduledCourse(scheduledCourseId, payload),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["scheduled-courses"] });
      queryClient.invalidateQueries({
        queryKey: ["scheduled-course", variables.scheduledCourseId],
      });
      toast.success("Scheduled course updated successfully!");
    },
    onError: (error: any) => {
      console.error("Error updating scheduled course:", error);
      toast.error(
        `Failed to update scheduled course: ${
          error.response?.data?.message || error.message || "Please try again."
        }`
      );
    },
  });
}

// Delete a scheduled course
export function useDeleteScheduledCourse() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: deleteScheduledCourse,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scheduled-courses"] });
      toast.success("Scheduled course deleted successfully!");
    },
    onError: (error: any) => {
      console.error("Error deleting scheduled course:", error);
      toast.error(
        `Failed to delete scheduled course: ${
          error.response?.data?.message || error.message || "Please try again."
        }`
      );
    },
  });
}
