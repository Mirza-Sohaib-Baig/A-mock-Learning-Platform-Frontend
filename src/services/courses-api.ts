import { httpClient } from "@/config/http-client";
import { Course } from "@/types/course";


export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

export interface GetCoursesResponse {
  items: Course[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// Get courses list (simplified format for dropdowns)
// For super admins, this should return all courses regardless of organization
// Optional organizationId param to filter courses by organization
export async function getCoursesList(organizationId?: string): Promise<Array<{ courseId: string; title: string; organizationId?: string }>> {
  const response = await httpClient.get("/courses/list", {
    params: organizationId ? { organizationId } : undefined,
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data?.data || response.data;
}

// Get all courses for dropdowns (uses /courses endpoint)
// This uses the same endpoint as the courses table to ensure consistency
export async function getAllCoursesList(): Promise<Array<{ courseId: string; title: string }>> {
  // Use the same endpoint as the courses table with a reasonable limit
  // The backend should handle organization filtering correctly
  const response = await httpClient.get("/courses", {
    params: { page: 1, limit: 100 }, // Reasonable limit that backend should accept
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  
  // Transform the response to match the expected format
  const courses = response.data?.data?.items || response.data?.items || [];
  return courses.map((course: any) => ({
    courseId: course.courseId || course.id,
    title: course.title || course.name,
  }));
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
  organizationId?: string;  // For super admin to associate course with organization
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