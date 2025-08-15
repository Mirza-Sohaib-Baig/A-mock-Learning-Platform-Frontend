export interface Course {
  courseId: string; // Changed from 'id' to match backend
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
  // Favorite status
  isFavorite?: boolean;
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
  isFavorited?: boolean; // Backend flag indicating if course is favorited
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

// Favorite course interfaces
export interface FavoriteResponse {
  isFavorited: boolean;
  action: 'added_to_favorites' | 'removed_from_favorites';
  courseId: string;
  userId: string;
  timestamp: string;
}

export interface FavoriteStatusResponse {
  isFavorited: boolean;
  courseId: string;
}

export interface FavoriteMetadata {
  note?: string;
  priority?: 'low' | 'medium' | 'high';
}
