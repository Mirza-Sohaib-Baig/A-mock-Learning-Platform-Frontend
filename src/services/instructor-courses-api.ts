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

// Create a new course
export async function createCourse(payload: {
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
}): Promise<ApiResponse<Course>> {
  const response = await httpClient.post("/courses", payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Update a course (full update)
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
  }
): Promise<ApiResponse<Course>> {
  const response = await httpClient.put(`/courses/${id}`, payload, {
    headers: {
      Authorization: `Bearer ${localStorage.getItem("access_token")}`,
    },
  });
  return response.data;
}

// Partial update a course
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
  }>
): Promise<ApiResponse<Course>> {
  const response = await httpClient.patch(`/courses/${id}`, payload, {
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


