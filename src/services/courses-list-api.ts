import { httpClient } from "@/config/http-client";

export interface CourseListItem {
  courseId: string;
  title: string;
}

export class CoursesListApiService {
  static async getCoursesList(): Promise<CourseListItem[]> {
    try {
      const response = await httpClient.get<{
        code: number;
        status: string;
        message: string;
        data: CourseListItem[];
      }>('/courses/list');
      
      // The courses array is in response.data.data
      const coursesData = response.data.data;
      
      // Transform the response to handle null titles
      const courses = coursesData.map(course => ({
        courseId: course.courseId,
        title: course.title || "Untitled Course"
      }));
      
      return courses;
    } catch (error) {
      console.error('Error fetching courses list:', error);
      throw error;
    }
  }
}
