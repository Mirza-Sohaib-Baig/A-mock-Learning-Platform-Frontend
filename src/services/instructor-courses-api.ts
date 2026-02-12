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

export interface InstructorCourse extends Course {
  instructorName: string;
  enrollmentCount: number;
}

export interface InstructorCoursesResponse {
  items: InstructorCourse[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CourseOutline {
  courseId: string;
  title: string;
  manifest?: {
    title: string;
    modules: Array<{
      slug?: string;
      order: number;
      title: string;
      description?: string;
      isLocked?: boolean;
      lessons: Array<{
        slug?: string;
        order: number;
        title: string;
        description?: string;
        isLocked?: boolean;
        files: Array<{
          id?: string;
          path: string;
          order: number;
          title: string;
          type: string;
          isLocked?: boolean;
        }>;
      }>;
    }>;
  };
  outline?: {
    modules: Array<{
      order: number;
      title: string;
      isLocked?: boolean;
      lessons: Array<{
        order: number;
        title: string;
        isLocked?: boolean;
        files: Array<{
          order: number;
          title: string;
          type: string;
          isLocked?: boolean;
        }>;
      }>;
    }>;
  };
}

export interface CourseProgress {
  courseId: string;
  userId: string;
  totalModules: number;
  completedModules: number;
  totalLessons: number;
  completedLessons: number;
  progressPercentage: number;
  lastAccessedAt: string;
  moduleProgress: Array<{
    moduleId: string;
    moduleTitle: string;
    totalLessons: number;
    completedLessons: number;
    progressPercentage: number;
  }>;
}

// Get all courses (admin/instructor view)
export async function getCourses({
  page,
  limit,
  search,
  sortOrder = "DESC",
}: {
  page: number;
  limit: number;
  search?: string;
  sortOrder?: "ASC" | "DESC";
}): Promise<ApiResponse<GetCoursesResponse>> {
  const response = await httpClient.get("/courses", {
    params: { page, limit, search, sortOrder },
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Get instructor's courses by instructor ID
export async function getInstructorCourses(
  instructorId: string,
  {
    page,
    limit,
    search,
    sortOrder = "DESC",
  }: {
    page: number;
    limit: number;
    search?: string;
    sortOrder?: "ASC" | "DESC";
  }
): Promise<ApiResponse<InstructorCoursesResponse>> {
  const response = await httpClient.get(`/courses/instructor/${instructorId}`, {
    params: { page, limit, search, sortOrder },
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Get my courses (authenticated instructor's courses)
export async function getMyCourses({
  page,
  limit,
  search,
  sortOrder = "DESC",
}: {
  page: number;
  limit: number;
  search?: string;
  sortOrder?: "ASC" | "DESC";
}): Promise<ApiResponse<InstructorCoursesResponse>> {
  const response = await httpClient.get("/courses/my", {
    params: { page, limit, search, sortOrder },
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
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
    } else if (key === "scheduledCourseData" && typeof value === "object") {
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

// Create a new course (supports optional image via multipart)
export async function createCourse(
  payload: {
    title: string;
    description?: string;
    duration?: number;
    level?: string;
    language?: string;
    deliveryMode?: string;
    imageUrl?: string;
    instructorId?: string;
    organizationId?: string;
    isInstructorLed?: boolean;
    bucketUrl?: string;
    githubRepoUrl?: string;
    manifest?: any;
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

// Update a course (full update; supports optional image via multipart)
export async function updateCourse(
  id: string,
  payload: {
    title?: string;
    description?: string;
    duration?: number;
    level?: string;
    language?: string;
    deliveryMode?: string;
    imageUrl?: string;
    instructorId?: string;
    organizationId?: string;
    studentIds?: string[];
    manifest?: any;
    isInstructorLed?: boolean;
    scheduledCourseData?: {
      courseName: string;
      instructorId: string;
      startDate: string;
      endDate: string;
      recurrence: string;
      daySchedules: Record<string, { startTime: string; endTime: string }>;
    };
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

// Partial update a course (supports optional image via multipart)
export async function partialUpdateCourse(
  id: string,
  payload: Partial<{
    title: string;
    description: string;
    duration: number;
    level: string;
    language: string;
    deliveryMode: string;
    imageUrl: string;
    instructorId: string;
    organizationId: string;
    studentIds: string[];
    manifest: any;
    isInstructorLed: boolean;
    scheduledCourseData: {
      courseName: string;
      instructorId: string;
      startDate: string;
      endDate: string;
      recurrence: string;
      daySchedules: Record<string, { startTime: string; endTime: string }>;
    };
  }> & { imageFile?: File }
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
    const response = await fetch(`${getCoursesBaseUrl()}/courses/${id}`, {
      method: "PATCH",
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
  const response = await httpClient.patch(`/courses/${id}`, rest, {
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

// Get course outline
export async function getCourseOutline(courseId: string): Promise<ApiResponse<CourseOutline>> {
  const response = await httpClient.get(`/courses/${courseId}/outline`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Get course progress
export async function getCourseProgress(courseId: string): Promise<ApiResponse<CourseProgress>> {
  const response = await httpClient.get(`/courses/${courseId}/progress`, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}


