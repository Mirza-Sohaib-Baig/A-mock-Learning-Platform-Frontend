export interface Course {
  courseId: string; // Changed from 'id' to match backend
  title: string; // Backend returns 'title', not 'name'
  description: string;
  instructor: {
    userId: string;
    firstName: string;
    lastName: string;
    email?: string;
  };
  enrolledUsers: number;
  enrolledStudentsCount?: number; // API returns this field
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
  // Additional backend fields
  duration?: number;
  level?: string;
  language?: string;
  deliveryMode?: string;
  bucketUrl?: string;
  githubRepoUrl?: string;
  imageUrl?: string;
  dateCreated?: string;
  updatedAt?: string;
  manifest?: any;
  // Instructor-specific fields
  instructorId?: string;
  instructorName?: string;
  enrollmentCount?: number;
  organizationId?: string;
  organizationName?: string;
  isInstructorLed?: boolean;
  createdAt?: string;
  // Enrolled students data
  enrolledStudents?: Array<{
    userId: string;
    username: string;
    firstName: string;
    lastName: string;
    email: string;
    enrollmentDate: string;
    progressPercentage: number;
  }>;
}

export interface CourseFilters {
  search: string;
  category?: string;
  level?: string;
  duration?: string;
  instructor?: string;
  status?: string;
  enrollmentRange?: string;
  tags?: string;
  type?: string;
}

// New interfaces for Learner Courses API with enhanced tab support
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

  // Course manifest for curriculum and content
  manifest?: {
    title: string;
    modules: Array<{
      slug: string;
      order: number;
      title: string;
      description?: string;
      isLocked?: boolean;
      lessons: Array<{
        slug: string;
        order: number;
        title: string;
        description?: string;
        isLocked?: boolean;
        files: Array<{
          path: string;
          type: string;
          order: number;
          title: string;
          defaultContent?: string;
          isLocked?: boolean;
          meta?: {
            duration_sec: number;
          };
        }>;
      }>;
    }>;
  };

  // Optional fields based on tab type
  enrollment?: {
    enrollmentId: string;
    enrollmentStatus: string;
    enrollmentDate: string;
    progressPercentage: number;
  };

  rating?: {
    averageRating: number;
    ratingCount: number;
  };

  popularity?: {
    enrollmentCount: number;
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
  tab?: "all-available" | "enrolled" | "popular" | "top-rated" | "favorites";
  search?: string;
  level?: string;
  language?: string;
  deliveryMode?: string;
  instructorId?: string;
  page?: number;
  limit?: number;
  sortBy?:
    | "title"
    | "dateCreated"
    | "duration"
    | "level"
    | "rating"
    | "popularity"
    | "enrollmentCount";
  sortOrder?: "ASC" | "DESC";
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
  action: "added_to_favorites" | "removed_from_favorites";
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
  priority?: "low" | "medium" | "high";
}
