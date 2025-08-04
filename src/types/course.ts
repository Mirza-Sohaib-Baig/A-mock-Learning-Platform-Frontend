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
