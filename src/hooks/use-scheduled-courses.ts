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
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["scheduled-courses"] });
      // Invalidate the specific course's scheduled course query if courseId is present
      if (data?.data?.courseId) {
        queryClient.invalidateQueries({
          queryKey: ["scheduled-course", "course", data.data.courseId],
        });
      }
      toast.success("Instructor-led course scheduled successfully.");
    },
    onError: (error: any) => {
      console.error("Error creating scheduled course:", error);
      
      // Extract error message from API response
      let errorMessage = "Failed to create scheduled course. Please try again.";
      
      if (error?.response?.data) {
        const apiError = error.response.data;
        if (apiError.message) {
          // Handle array of messages
          if (Array.isArray(apiError.message)) {
            errorMessage = apiError.message.join(", ");
          } else if (typeof apiError.message === "string") {
            errorMessage = apiError.message;
          }
        }
      } else if (error?.message) {
        errorMessage = error.message;
      }
      
      toast.error(errorMessage);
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
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ["scheduled-courses"] });
      queryClient.invalidateQueries({
        queryKey: ["scheduled-course", variables.scheduledCourseId],
      });
      // Invalidate the course-specific scheduled course query if courseId is present
      const courseId = data?.data?.courseId || variables.courseId;
      if (courseId) {
        queryClient.invalidateQueries({
          queryKey: ["scheduled-course", "course", courseId],
        });
      }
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
