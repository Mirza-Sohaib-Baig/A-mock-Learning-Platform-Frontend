export interface User {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Instructor" | "Learner";
  enrolledCourses: number | null;
  lastActive: string;
  status: "Active" | "Inactive";
}

export interface UserFilters {
  search: string;
  role: string;
  domain: string;
}

export interface PaginationInfo {
  currentPage: number;
  totalPages: number;
  totalEntries: number;
  entriesPerPage: number;
}
