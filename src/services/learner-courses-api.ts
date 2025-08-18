import { httpClient } from "@/config/http-client";

// Learner Course types (for enrolled courses)
export interface LearnerCourse {
  courseId: string;
  title: string;
  imageUrl?: string | null;
}

// Detailed learner course (when fetching individual course)
export interface LearnerCourseDetails extends LearnerCourse {
  description?: string | null;
  duration?: number | null;
  level?: string | null;
  language?: string | null;
}

// API Response wrapper for learner courses
export interface LearnerCoursesApiResponse {
  code: number;
  status: string;
  message: string;
  data: LearnerCourse[];
}

export class LearnerCoursesApiService {
  // Get enrolled courses for the learner (optimized for dropdowns)
  static async getEnrolledCourses(
    params: {
      search?: string;
    } = {}
  ): Promise<LearnerCourse[]> {
    const response = await httpClient.get<LearnerCoursesApiResponse>(
      "/learner/resources/courses",
      {
        params,
      }
    );

    // Handle the wrapped API response format
    let courses: LearnerCourse[] = [];

    if (response.data.data && Array.isArray(response.data.data)) {
      courses = response.data.data;
    } else if (Array.isArray(response.data)) {
      // Fallback for direct array response
      courses = response.data as any;
    }

    // Ensure courses have required fields and handle null titles
    return courses.map((course) => ({
      courseId: course.courseId,
      title: course.title || "Untitled",
      imageUrl: course.imageUrl || null,
    }));
  }

  // Get detailed course information for a specific enrolled course
  static async getCourseDetails(
    courseId: string
  ): Promise<LearnerCourseDetails> {
    const response = await httpClient.get<{
      code: number;
      status: string;
      message: string;
      data: LearnerCourseDetails;
    }>(`/learner/resources/courses/${courseId}`);

    // Handle the wrapped API response format
    const course = response.data.data || response.data;

    return {
      courseId: course.courseId,
      title: course.title || "Untitled",
      imageUrl: course.imageUrl || null,
      description: course.description || null,
      duration: course.duration || null,
      level: course.level || null,
      language: course.language || null,
    };
  }
}
