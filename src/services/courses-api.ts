import { httpClient } from "@/config/http-client";
import { Course } from "@/types/course";


export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

export interface GetCoursesResponse {
  data: Course[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Get courses list (simplified format for dropdowns)
export async function getCoursesList(): Promise<Array<{ courseId: string; title: string }>> {
  const response = await httpClient.get("/courses/list", {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data?.data || response.data;
}

// Get all courses
export async function getCourses({
    page,
    limit,
    search,
  }: {
    page: number;
    limit: number;
    search?: string;
  }): Promise<ApiResponse<GetCoursesResponse>> {
    const response = await httpClient.get("/courses", {
      params: { page, limit, search },
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    });
    
    // Return the response in the same structure as users API
    return response.data;
  }

// Get a single course by ID
export async function getCourseById(id: string): Promise<ApiResponse<Course>> {
  const response = await httpClient.get(`/courses/${id}`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

export async function createCourse(payload: {
  title: string;
  description?: string;
  duration?: number;
  language?: string;
  instructorId?: string;
  level?: string;
  bucketUrl?: string;
  githubRepoUrl?: string;
  deliveryMode?: string;
  imageUrl?: string;
  manifest?: any;
}): Promise<ApiResponse<Course>> {
  const response = await httpClient.post("/courses", payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Update a course
export async function updateCourse(id: string, payload: any): Promise<ApiResponse<Course>> {
  const response = await httpClient.put(`/courses/${id}`, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Delete a course
export async function deleteCourse(courseId: string): Promise<ApiResponse<{ message: string }>> {
    const response = await httpClient.delete(`/courses/${courseId}`, {
      headers: {
        Authorization: `Bearer ${localStorage.getItem("access_token")}`,
      },
    });
    return response.data;
  }