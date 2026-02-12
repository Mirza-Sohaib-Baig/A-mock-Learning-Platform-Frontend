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

const COURSE_IMAGE_MAX_SIZE = 5 * 1024 * 1024; // 5 MB per API spec
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/gif"];

function buildCourseFormData(payload: Record<string, unknown>, imageFile?: File): FormData {
  const formData = new FormData();
  for (const [key, value] of Object.entries(payload)) {
    if (value === undefined || value === null) continue;
    if (key === "manifest" && typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else if (Array.isArray(value)) {
      formData.append(key, JSON.stringify(value));
    } else if (typeof value === "object") {
      formData.append(key, JSON.stringify(value));
    } else {
      formData.append(key, String(value));
    }
  }
  if (imageFile) {
    formData.append("image", imageFile);
  }
  return formData;
}

function getCoursesBaseUrl(): string {
  const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000/api";
  return base.replace(/\/$/, "");
}

function getAuthHeaders(): Record<string, string> {
  const token = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
  const headers: Record<string, string> = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  return headers;
}

export async function createCourse(
  payload: {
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
    organizationId?: string;
    students?: string[];
  } & { imageFile?: File }
): Promise<ApiResponse<Course>> {
  const { imageFile, ...rest } = payload;
  if (imageFile) {
    if (imageFile.size > COURSE_IMAGE_MAX_SIZE) {
      const err: any = new Error("Image is too large. Max size is 5 MB.");
      err.response = { data: { message: err.message }, status: 400 };
      throw err;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
      const err: any = new Error("Invalid image type. Allowed: JPG, JPEG, PNG, WebP, GIF.");
      err.response = { data: { message: err.message }, status: 400 };
      throw err;
    }
    const formData = buildCourseFormData(rest as Record<string, unknown>, imageFile);
    const response = await fetch(`${getCoursesBaseUrl()}/courses`, {
      method: "POST",
      headers: getAuthHeaders(),
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) {
      const err: any = new Error(data?.message || "Failed to create course");
      err.response = { data, status: response.status };
      throw err;
    }
    return data?.data ? data : { data };
  }
  const response = await httpClient.post("/courses", rest, {
    headers: { Authorization: getAuthHeaders().Authorization },
  });
  return response.data;
}

// Update a course (supports optional image file via multipart)
export async function updateCourse(
  id: string,
  payload: any & { imageFile?: File }
): Promise<ApiResponse<Course>> {
  const { imageFile, ...rest } = payload;
  if (imageFile) {
    if (imageFile.size > COURSE_IMAGE_MAX_SIZE) {
      const err: any = new Error("Image is too large. Max size is 5 MB.");
      err.response = { data: { message: err.message }, status: 400 };
      throw err;
    }
    if (!ALLOWED_IMAGE_TYPES.includes(imageFile.type)) {
      const err: any = new Error("Invalid image type. Allowed: JPG, JPEG, PNG, WebP, GIF.");
      err.response = { data: { message: err.message }, status: 400 };
      throw err;
    }
    const formData = buildCourseFormData(rest, imageFile);
    const response = await fetch(`${getCoursesBaseUrl()}/courses/${id}`, {
      method: "PUT",
      headers: getAuthHeaders(),
      body: formData,
    });
    const data = await response.json();
    if (!response.ok) {
      const err: any = new Error(data?.message || "Failed to update course");
      err.response = { data, status: response.status };
      throw err;
    }
    return data?.data ? data : { data };
  }
  const response = await httpClient.put(`/courses/${id}`, rest, {
    headers: { Authorization: getAuthHeaders().Authorization },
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