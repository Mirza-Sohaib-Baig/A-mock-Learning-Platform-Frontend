import { httpClient } from "@/config/http-client";

// Course types
export interface Course {
  courseId: string;
  title: string;
  description?: string;
  bucketUrl?: string;
  deliveryMode?: string;
  githubRepoUrl?: string;
  dateCreated: string;
  updatedAt: string;
  imageUrl?: string;
  duration?: number;
  level?: string;
  language?: string;
  manifest?: any;
  instructor?: {
    userId: string;
    firstName: string;
    lastName: string;
    imageUrl?: string;
    username: string;
    email: string;
    phoneNumber?: string;
    department?: string;
    joinDate?: string;
    status: number;
    customFields?: any;
    config?: any;
    auth0UserId?: string;
    subscriptionIds?: any;
    stripeSubId?: string;
    stripeSubExpirationDate?: string;
    stripeCustomerId?: string;
    subscriptionProductNames?: string[];
    subscriptionLastWebhookTimestamp?: string;
    dateCreated: string;
    lastActive: string;
  };
}

// API Response wrapper
export interface ApiResponse<T> {
  code: number;
  status: string;
  message: string;
  data: T;
}

export interface GetCoursesResponse extends Array<Course> {}

export class CoursesApiService {
  // Get all courses with optional search
  static async getCourses(
    params: {
      search?: string;
    } = {}
  ): Promise<Course[]> {
    const response = await httpClient.get<ApiResponse<Course[]>>("/courses", {
      params,
    });

    // Handle API response format
    let courses: Course[] = [];

    if (response.data.data && Array.isArray(response.data.data)) {
      courses = response.data.data;
    } else if (Array.isArray(response.data)) {
      courses = response.data;
    }

    // Return courses with proper typing
    return courses.map((course) => ({
      courseId: course.courseId,
      title: course.title,
      description: course.description || "",
      bucketUrl: course.bucketUrl || "",
      deliveryMode: course.deliveryMode || "",
      githubRepoUrl: course.githubRepoUrl || "",
      dateCreated: course.dateCreated,
      updatedAt: course.updatedAt,
      imageUrl: course.imageUrl || "",
      duration: course.duration || 0,
      level: course.level || "",
      language: course.language || "",
      manifest: course.manifest,
      instructor: course.instructor,
    }));
  }

  // Get a specific course by ID
  static async getCourseById(id: string): Promise<Course> {
    const response = await httpClient.get<ApiResponse<Course>>(
      `/courses/${id}`
    );

    if (response.data.data) {
      return response.data.data;
    }

    // Handle direct response - this shouldn't happen with the API format you provided
    throw new Error("Invalid API response format");
  }
}
