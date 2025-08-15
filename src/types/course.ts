export interface Course {
  id: string;
  name: string;
  description: string;
  instructor: string;
  enrolledUsers: number;
  pendingComments: number;
  // Additional fields for the user courses view
  rating?: number;
  reviews?: number;
  lessons?: number;
  hours?: number;
  category?: string;
  image?: string;
}

export interface CourseFilters {
  search: string;
}

// New interfaces for Learner Courses API
export interface LearnerCourse {
  courseId: string;
  title: string;
  description: string;
  imageUrl?: string;
  duration: number;
  level: string;
  language: string;
  deliveryMode: string;
  bucketUrl?: string;
  githubRepoUrl?: string;
  dateCreated: string;
  updatedAt: string;
  instructor: {
    userId: string;
    firstName: string;
    lastName: string;
    email: string;
  };
}

export interface LearnerCoursesResponse {
  courses: LearnerCourse[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface LearnerCoursesQueryParams {
  search?: string;
  level?: string;
  language?: string;
  deliveryMode?: string;
  instructorId?: string;
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'dateCreated' | 'duration' | 'level';
  sortOrder?: 'ASC' | 'DESC';
}

export interface CourseStatistics {
  totalCourses: number;
  coursesByLevel: Record<string, number>;
  coursesByLanguage: Record<string, number>;
  coursesByDeliveryMode: Record<string, number>;
}
