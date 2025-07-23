export interface Course {
  id: string;
  name: string;
  description: string;
  instructor: string;
  enrolledUsers: number;
  pendingComments: number;
}

export interface CourseFilters {
  search: string;
}
