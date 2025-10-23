import { httpClient } from "@/config/http-client";
import {
  CreateScheduledCourseRequest,
  ScheduledCourse,
} from "@/types/scheduled-course";

export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

// Create a new scheduled course
export async function createScheduledCourse(
  payload: CreateScheduledCourseRequest
): Promise<ApiResponse<ScheduledCourse>> {
  const response = await httpClient.post("/scheduled-courses", payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Get a specific scheduled course
export async function getScheduledCourse(
  scheduledCourseId: string
): Promise<ApiResponse<ScheduledCourse>> {
  const response = await httpClient.get(
    `/scheduled-courses/${scheduledCourseId}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    }
  );
  return response.data;
}

// Get all scheduled courses for an instructor
export async function getScheduledCoursesByInstructor(
  instructorId: string
): Promise<ApiResponse<ScheduledCourse[]>> {
  const response = await httpClient.get(
    `/scheduled-courses/instructor/${instructorId}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    }
  );
  return response.data;
}

// Update an existing scheduled course
export async function updateScheduledCourse(
  scheduledCourseId: string,
  payload: Partial<CreateScheduledCourseRequest>
): Promise<ApiResponse<ScheduledCourse>> {
  const response = await httpClient.put(
    `/scheduled-courses/${scheduledCourseId}`,
    payload,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    }
  );
  return response.data;
}

// Delete a scheduled course
export async function deleteScheduledCourse(
  scheduledCourseId: string
): Promise<ApiResponse<{ message: string }>> {
  const response = await httpClient.delete(
    `/scheduled-courses/${scheduledCourseId}`,
    {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    }
  );
  return response.data;
}

// Get all scheduled courses (admin)
export async function getAllScheduledCourses(): Promise<
  ApiResponse<ScheduledCourse[]>
> {
  const response = await httpClient.get("/scheduled-courses", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}
